// World XIII, the Cinder Hound, redrawn (2026-12-23). "It runs on ash and smells the dying." A tracking hound, lean as a rake, following a
// trail with its nose an inch from the floor. It burnt long ago: what walks is grey cinder in the shape of a dog, and the black fire
// inside is what holds the pieces to each other. Its flank has fallen in, and one sees the ribs stand in the flame like bars.
// Built facing right, near side to us. Skeleton: withers over the elbow, deep breast, loin tucked high, croup falling away; stifle
// forward, hock back and high; the far fore just set down, the far hind coming through. Neck reaching forward and down from the withers,
// head hung on it, ear falling to the cheek. Bones as before.
'use strict';
const Q = require('./kit_pyre2');
const { G, E, INK, F3, C, VH, pal, clip, split, side, rnd } = Q;
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig, norm } = E;
const GY = 1070;
function cinderHound() {
  const f = G.big(new Fig(Q.foe(1305, { groundY: GY, inkW: 2, inkHeavy: 4.2 })), 1.2), FL = (p, c, op) => f.flat(p, c, { op });
  const cd = pal('#777074', { d: '#443e47', dd: '#1f1b24', l: '#aca3a3' }), cf = pal('#4a454c', { d: '#2e2931', dd: '#17131a', l: '#6b646b' });
  const fur = { c: '#5e575c', d: '#39333b', dd: '#17131b', l: '#958b8d' }, fur2 = { c: '#7f777a', d: '#4b444c', dd: '#1f1a22', l: '#b9afad' }, furD = { c: '#38323a', d: '#231f27', dd: '#0f0c12', l: '#5f575f' };
  const J = { hn: [[262, 700], [336, 826], [222, 936]], hf: [[290, 696], [416, 820], [330, 934]], fn: [[616, 742], [556, 838], [584, 966]], ff: [[640, 730], [636, 832], [716, 936]] };
  f.joint('spine_1', [280, 690]).joint('spine_2', [440, 680], 'spine_1').joint('neck', [590, 660], 'spine_2').joint('head', [724, 822], 'neck').joint('jaw', [748, 900], 'head').joint('tail_1', [222, 652], 'spine_1').joint('tail_2', [112, 772], 'tail_1');
  for (const k of ['hf', 'ff', 'hn', 'fn']) { const p = k[0] === 'h' ? 'spine_1' : 'spine_2'; f.joint(`leg_${k}_1`, J[k][0], p).joint(`leg_${k}_2`, J[k][1], `leg_${k}_1`).joint(`leg_${k}_3`, J[k][2], `leg_${k}_2`); }
  const cuts = (k, r1, r2) => { const [H, K, A] = J[k], u = norm(sub(H, K)), v = norm(sub(A, K)); return [[`leg_${k}_1`, side(K, norm(sub(u, v)), r1)], [`leg_${k}_2`, [side(K, norm(sub(v, u)), r1), side(A, mul(v, -1), r2)]], [`leg_${k}_3`, side(A, v, r2)]]; };
  const tuft = (l, dir, len, o = {}) => G.coat(f, l, dir, len, o.col || (() => f.r() < 0.3 ? fur2 : f.r() < 0.4 ? furD : fur), Object.assign({ w: 0.26, sw: 1.1, mess: 0.45 }, o));

  f.bone('root'); Q.floor(f, [450, GY - 3], 360, 14, { drifts: 5, bits: 14 });
  for (const [x, s] of [[86, 0.8], [168, 0.9]]) { for (const [a, b, r] of [[0, 0, 9], [14, -4, 4], [18, 1, 4], [15, 6, 4]]) FL(ell([x + a * s, GY + 6 + b * 0.5], r * s, r * s * 0.4, 0, 8), '#8f878a', 0.8); }

  // ---- the far legs
  { const M = q => q.map(([x, y, z]) => [x, y, z]);
    Q.beastLeg(f, M([[356, 700], [420, 768], [444, 818], [424, 856], [376, 900], [356, 936], [366, 990], [378, 1030]]), M([[262, 730], [310, 786], [346, 846], [330, 880], [314, 920], [334, 986], [350, 1034]]), [[290, 660]], cf, true, cuts('hf', 46, 24), { lines: [[[[330, 760], [380, 820], [360, 870]], 7]] });
    f.bone('leg_hf_3'); Q.paw(f, [366, 0], 1.02, GY - 7, cf, { far: true }); f.bone('leg_hf_2'); Q.seams(f, [402, 850], 2.2, 34, 4, 2);
    Q.beastLeg(f, M([[696, 750], [690, 800], [690, 850], [730, 926], [738, 960], [736, 1000], [742, 1034]]), M([[600, 740], [606, 810], [622, 850], [668, 900], [698, 944], [706, 996], [710, 1036]]), [[640, 680]], cf, true, cuts('ff', 40, 20), {});
    f.bone('leg_ff_3'); Q.paw(f, [726, 0], 1.0, GY - 7, cf, { far: true }); }

  // ---- the tail: carried low, bone and scorched feather, its end still burning
  { const T = [[232, 654], [178, 656], [132, 704], [108, 776], [96, 850], [112, 906]], R = G.tube(T, [44, 30, 22, 17, 12, 6], { curve: true }), dr = norm(sub(T[3], T[2])), cut = [['tail_1', side([112, 772], mul(dr, -1), 14)], ['tail_2', side([112, 772], dr, 14)]];
    split(f, () => { const d = f.part(R.poly, F3.flesh(f, cd, { inkW: 1.8, inkHeavy: 3.8, hatch: false, shade: 0.4, maxShade: 9 })); const L = []; for (let i = 0; i < 74; i++) { const t = 0.5 + 4.4 * (i / 74), v = i % 3 === 0 ? 0.7 : i % 3 === 1 ? 0 : -0.7; L.push([...R.at(t, v), t, v]); }
      tuft(L, p => { const q = R.at(p[2], 0), z = R.at(Math.min(5, p[2] + 0.12), 0), s = sub(z, q); return Math.atan2(s[1], s[0]) - p[3] * 0.65 * 1; }, p => 22 + 13 * Math.sin(Math.PI * p[2] / 5), {}); }, cut);
    f.bone('tail_2'); Q.fire(f, [[104, 884], [116, 906]], 78, { n: 4, w: 9, lean: -16, ash: 6 }); }

  // ---- the trunk
  const top = [[664, 668], [630, 618], [590, 594], [540, 588], [470, 604], [400, 598], [330, 602], [268, 624], [226, 662]], rump = [[208, 706], [222, 760], [262, 790]], belly = [[330, 748], [386, 744], [446, 780], [520, 836], [584, 850], [640, 822], [674, 768], [680, 716]], body = [...top, ...rump, ...belly];
  const hole = [[402, 660], [440, 640], [500, 644], [540, 668], [544, 720], [528, 776], [496, 800], [452, 764], [414, 724]];
  split(f, () => {
    const d = f.part(body, F3.flesh(f, cd, { inkW: 0, inkHeavy: 0, shade: 0, hatch: false, hi: 0 }));
    clip(f, d, () => {
      FL([[200, 700], [280, 712], [350, 700], [420, 712], [520, 780], [600, 796], [700, 740], [700, 880], [200, 880]], cd.d, 0.85); FL([[200, 760], [330, 730], [400, 734], [500, 812], [590, 826], [660, 800], [660, 880], [200, 880]], cd.dd, 0.6);
      FL([[300, 612], [400, 610], [470, 616], [540, 602], [600, 610], [560, 640], [470, 636], [380, 634], [300, 650]], cd.l, 0.5); FL([[590, 620], [640, 660], [656, 720], [630, 760], [596, 700], [580, 650]], cd.l, 0.42);
      f.stroke([[552, 598], [566, 680], [606, 742], [650, 770]], 11, cd.dd, { op: 0.7 }); f.stroke([[600, 610], [600, 680], [622, 740]], 7, cd.dd, { op: 0.45 }); f.stroke([[352, 606], [336, 670], [350, 740]], 11, cd.dd, { op: 0.6 });
      for (let i = 0; i < 8; i++) { const x = 330 + i * 26; f.stroke([[x, 602 - (i % 2)], [x + 7, 612], [x + 4, 622]], 5, cd.dd, { op: 0.6 }); }   // the spine's knobs
      // the flank fallen in: black, the fire standing in it, and the ribs in front of the fire
      f.flat(hole.map(p => add([474, 716], mul(sub(p, [474, 716]), 1.12))), '#17131b', { op: 0.75 }); f.flat(hole, '#07060a');
      clip(f, hole, () => { Q.fire(f, [[416, 770], [470, 800], [530, 806]], 150, { n: 9, w: 13, lean: 10, licks: 2, ash: 0, glow: 0.4 }); });
      for (let i = 0; i < 6; i++) { const x = 416 + i * 27, l = [[x + 2, 626], [x - 14 + i * 2, 680], [x - 8 + i * 5, 740 + i * 7], [x + 18 + i * 4, 778 + i * 9]], w = 13 - i * 0.4, brk = i === 2; const m = brk ? [l[0], l[1], lerp(l[1], l[2], 0.55)] : l, T = G.tube(m, m.map((_, k) => w * [0.9, 1.1, 1, 0.7][k]), { curve: true, steps: 6 }); f.flat(T.poly, '#8f8580', { stroke: INK, sw: 2.6 }); clip(f, T.poly, () => { f.flat(T.band(0, m.length - 1, -1.2, -0.1), '#4b434a', { op: 0.9 }); f.flat(T.band(0.1, m.length - 1.2, 0.25, 0.7), '#cbbfb4', { op: 0.75 }); }); if (brk) { const e = l[2]; const T2 = G.tube([add(e, [2, 6]), l[3]], [w, w * 0.7]); f.flat(T2.poly, '#8f8580', { stroke: INK, sw: 2.4 }); f.stroke([T2.at(0.1, 0.5), T2.at(0.9, 0.5)], 3, '#cbbfb4', { op: 0.7 }); } }
      // where the hide ends it has gone to cinder
      const edge = [...hole, hole[0]]; for (let i = 0; i < edge.length - 1; i++) { const a = edge[i], b = edge[i + 1], n = norm(sub(lerp(a, b, 0.5), [474, 716])); violetEdge(f, a, b, n); }
      Q.charPatch(f, [[250, 640], [312, 630], [330, 664], [300, 704], [250, 700], [232, 676]], [[[260, 660], [316, 680]]], { crust: { size: 18 }, reach: 15 });
    });
    f.line(top, 2.4, INK); f.line([...top.slice(-1), ...rump, ...belly], 4.4, INK);
    Q.seams(f, [610, 640], 1.1, 60, 6.5, 3); Q.seams(f, [372, 636], 1.9, 50, 5.5, 2);
  }, [['spine_1', side([430, 690], [-1, 0.05], 0)], ['spine_2', side([430, 690], [1, -0.05], 26)]]);

  // ---- hackles down the back, and the fire that rides in them
  const ridge = [[604, 604], [540, 594], [470, 608], [400, 602], [330, 606], [270, 626]];
  for (const [b, a, z] of [['spine_1', 0.56, 1], ['spine_2', 0, 0.6]]) { f.bone(b); const P = G.alongLine(ridge, 46, a, z); Q.creep(f, G.alongLine(ridge, 9, a + 0.03, z - 0.03).map(p => add(p, [0, 6])), 58, 15, { lean: -20 }); tuft(P.map((p, i) => [p[0], p[1] + 5 + (i % 3) * 8]), () => Math.PI + 0.36, () => 30, { w: 0.24 }); tuft(P.filter((_, i) => i % 3 === 0).map(p => add(p, [0, 2])), () => Math.PI + 0.75, () => 34, { w: 0.22 }); }

  // ---- near hind leg
  { const fr = [[334, 676], [362, 760], [370, 818], [348, 858], [298, 902], [260, 938], [262, 990], [272, 1030]], bk = [[204, 700], [216, 770], [258, 840], [246, 882], [206, 922], [226, 984], [244, 1034]];
    Q.beastLeg(f, fr, bk, [[222, 654], [276, 640]], cd, false, cuts('hn', 56, 26), { lit: [[[[262, 664], [316, 690], [336, 750], [300, 780], [262, 740]]], [[[330, 800], [356, 816], [338, 850], [312, 840]]]], lines: [[[[240, 690], [262, 760], [312, 820]], 9], [[[312, 832], [286, 866], [236, 912]], 7], [[[300, 780], [330, 810], [352, 818]], 6]],
      after: q => { Q.charPatch(f, [[236, 720], [276, 716], [300, 752], [280, 790], [244, 772]], [[[240, 740], [290, 770]]], { crust: { size: 16 }, reach: 13 }); Q.seams(f, q(0.86, 0.5), -1.7, 34, 4.4, 2); Q.seams(f, [330, 716], 1.3, 40, 5, 2); } });
    f.bone('leg_hn_1'); tuft(Array.from({ length: 12 }, (_, i) => add(lerp([212, 712], [238, 800], i / 11), [5, 0])), () => 2.15, () => 26); f.bone('leg_hn_2'); tuft(Array.from({ length: 9 }, (_, i) => add(lerp([246, 850], [214, 916], i / 8), [6, 0])), () => 2.4, () => 22);
    f.bone('leg_hn_3'); Q.paw(f, [258, 0], 1.12, GY, cd); Q.fire(f, [[214, 940], [226, 962]], 40, { n: 3, w: 6, lean: -10, licks: 1, ash: 0 }); }

  // ---- near fore
  { const fr = [[664, 728], [642, 794], [616, 848], [604, 910], [604, 962], [604, 1000], [614, 1034]], bk = [[566, 740], [544, 796], [534, 842], [562, 896], [572, 960], [578, 1000], [584, 1036]];
    Q.beastLeg(f, fr, bk, [[582, 690], [632, 680]], cd, false, cuts('fn', 44, 22), { lit: [[[[600, 716], [644, 726], [634, 770], [604, 776]]]], lines: [[[[600, 700], [590, 770], [562, 830]], 8], [[[606, 850], [588, 900], [586, 950]], 5]], after: q => { Q.seams(f, q(0.9, 0.5), -1.6, 40, 4.6, 3); Q.seams(f, [620, 760], 2.2, 34, 4.6, 2); } });
    f.bone('leg_fn_2'); tuft(Array.from({ length: 9 }, (_, i) => add(lerp([540, 838], [566, 920], i / 8), [4, 0])), () => 2.0, () => 20); f.bone('leg_fn_3'); Q.paw(f, [600, 0], 1.12, GY, cd); }

  // ---- the neck: reaching down and forward, a ruff of scorched hair at the throat and crest
  f.bone('neck');
  { const crest = [[576, 604], [640, 632], [694, 690], [742, 770], [764, 812]], thr = [[700, 872], [668, 838], [646, 800], [624, 764]], n = [...crest, [744, 852], ...thr, [580, 700]], d = f.part(n, F3.flesh(f, cd, { inkW: 0, inkHeavy: 0, shade: 0, hatch: false, cast: false })); clip(f, d, () => { FL([[560, 690], [640, 720], [690, 790], [730, 850], [700, 900], [560, 800]], cd.d, 0.85); FL([[580, 740], [650, 770], [690, 830], [710, 880], [560, 880]], cd.dd, 0.6); FL([[610, 632], [660, 660], [710, 726], [744, 792], [716, 780], [670, 712], [610, 660]], cd.l, 0.5); f.stroke([[600, 650], [670, 740], [712, 820]], 9, cd.dd, { op: 0.55 }); f.stroke([[620, 700], [664, 770], [690, 840]], 7, cd.dd, { op: 0.55 }); });
    f.line(crest, 2.4, INK); f.line(thr, 4.2, INK); Q.seams(f, [676, 726], 2.1, 46, 5.4, 3);
    const T = G.alongLine(crest, 26, 0.02, 0.86); Q.creep(f, T.map(p => add(p, [-3, 5])), 50, 9, { lean: -16 }); tuft(T.map((p, i) => add(p, [-3 - (i % 3) * 6, 4 + (i % 3) * 7])), p => -2.6 + (p[1] - 600) * 0.001, () => 32); tuft(G.alongLine(thr, 14, 0, 1), () => 1.9, () => 26); }

  // ---- the head
  const HA = 0.86, HL = 206, H = frame([722, 806], HA, HL), HP = (p, c, op) => FL(H(p), c, op);
  f.bone('jaw');
  { f.flat(H([[0.3, 0.1], [0.92, 0.03], [0.9, 0.12], [0.5, 0.2]]), '#0c080d'); const j = H([[0.14, 0.16], [0.24, 0.27], [0.4, 0.275], [0.6, 0.235], [0.78, 0.19], [0.88, 0.165], [0.905, 0.125], [0.87, 0.105], [0.7, 0.14], [0.5, 0.17], [0.34, 0.13]]), d = f.part(j, F3.flesh(f, cd, { inkW: 1.8, inkHeavy: 3.6, hatch: false, shade: 0.3, maxShade: 9 })); clip(f, d, () => HP([[0.1, 0.24], [0.6, 0.2], [0.94, 0.14], [0.94, 0.3], [0.1, 0.34]], cd.dd, 0.6)); FL(H([[0.5, 0.155], [0.8, 0.105], [0.84, 0.115], [0.56, 0.175]]), '#5f3b47'); for (const [x, h] of [[0.85, 0.065], [0.8, 0.026], [0.75, 0.028], [0.7, 0.034], [0.62, 0.036], [0.55, 0.03]]) f.flat(H([[x - 0.014, 0.135 + (0.85 - x) * 0.12, 1], [x - 0.004, 0.135 - h + (0.85 - x) * 0.12, 1], [x + 0.016, 0.132 + (0.85 - x) * 0.12, 1]]), '#c9bda2', { stroke: INK, sw: 1.4 }); const p = H([[0.74, 0.18]])[0]; f.stroke([p, add(p, [2, 14]), add(p, [1, 26])], 3, '#3a323a'); }
  f.bone('head');
  { const h = [[-0.06, -0.1], [0.06, -0.185], [0.2, -0.205], [0.32, -0.18], [0.42, -0.115], [0.6, -0.095], [0.8, -0.1], [0.92, -0.105], [0.99, -0.075], [1.005, -0.01], [0.97, 0.03], [0.9, 0.05], [0.84, 0.085], [0.72, 0.105], [0.58, 0.125], [0.48, 0.15], [0.4, 0.155], [0.3, 0.2], [0.14, 0.225], [-0.02, 0.17]], d = f.part(H(h), F3.flesh(f, cd, { inkW: 2, inkHeavy: 4, hatch: false, shade: 0.06, maxShade: 6 }));
    clip(f, d, () => { HP([[-0.1, 0.02], [0.16, 0.03], [0.34, 0.03], [0.5, 0.05], [0.7, 0.03], [0.96, 0.0], [1.0, 0.3], [-0.1, 0.3]], cd.d, 0.85); HP([[-0.1, 0.12], [0.2, 0.12], [0.36, 0.1], [0.5, 0.11], [0.8, 0.07], [0.96, 0.04], [1, 0.3], [-0.1, 0.3]], cd.dd, 0.6); HP([[0.06, -0.17], [0.2, -0.19], [0.3, -0.165], [0.24, -0.12], [0.1, -0.12]], cd.l, 0.55); HP([[0.42, -0.1], [0.6, -0.08], [0.88, -0.09], [0.88, -0.05], [0.6, -0.04], [0.44, -0.06]], cd.l, 0.5); HP([[0.36, 0.0], [0.48, 0.02], [0.44, 0.06], [0.32, 0.06], [0.24, 0.03]], cd.l, 0.42);
      for (const [l, w] of [[[[0.3, -0.13], [0.42, -0.06], [0.44, 0.0]], 6], [[[0.44, 0.04], [0.6, 0.02], [0.78, 0.0]], 5], [[[0.18, 0.02], [0.24, 0.1], [0.2, 0.18]], 7]]) f.stroke(H(l), w, cd.dd, { op: 0.65 }); for (const x of [0.62, 0.68, 0.74, 0.8]) f.stroke(H([[x, 0.0], [x + 0.02, 0.05], [x - 0.01, 0.09]]), 3.4, cd.dd, { op: 0.7 }); // the lip wrinkled off the teeth
      Q.charPatch(f, H([[0.52, -0.12], [0.7, -0.12], [0.74, -0.05], [0.62, -0.02], [0.52, -0.05]]), [H([[0.54, -0.08], [0.72, -0.07]])], { crust: { size: 11 }, reach: 8, step: 8 }); });
    // teeth of the upper jaw below the lip
    for (const [x, y, l] of [[0.88, 0.055, 0.075], [0.82, 0.085, 0.03], [0.76, 0.094, 0.03], [0.7, 0.103, 0.032], [0.63, 0.113, 0.038], [0.56, 0.124, 0.036]]) f.flat(H([[x - 0.016, y - 0.006, 1], [x - 0.002, y + l, 1], [x + 0.016, y - 0.012, 1]]), '#d3c7ab', { stroke: INK, sw: 1.4 }); f.line(H([[0.94, 0.04], [0.84, 0.088], [0.72, 0.108], [0.58, 0.128], [0.48, 0.152]]), 3, INK);
    // nose: wet black leather, a comma for a nostril; the ash it draws in
    const n = f.part(H([[0.9, -0.112], [0.97, -0.1], [1.012, -0.05], [1.008, 0.01], [0.965, 0.03], [0.93, 0.0], [0.915, -0.05]]), F3.flesh(f, pal('#28232a', { d: '#151218', dd: '#0a080c', l: '#645c68' }), { inkW: 1.8, inkHeavy: 3, hatch: false })); f.flat(H([[0.955, -0.035], [0.985, -0.03], [0.992, -0.005], [0.97, 0.004]]), '#060507'); f.stroke(H([[0.93, -0.09], [0.97, -0.08], [0.99, -0.055]]), 3, '#8f8794', { op: 0.9 });
    // the eye: a slit of ember under the bone
    HP([[0.27, -0.1], [0.36, -0.12], [0.43, -0.07], [0.38, -0.03], [0.29, -0.035]], cd.dd, 0.9); f.flat(H([[0.3, -0.062, 1], [0.345, -0.088], [0.4, -0.068, 1], [0.35, -0.052]]), VH.mid, { stroke: '#0c0910', sw: 2.4 }); f.flat(H([[0.325, -0.066], [0.35, -0.078], [0.378, -0.068], [0.35, -0.06]]), VH.white); f.stroke(H([[0.26, -0.085], [0.33, -0.115], [0.42, -0.085]]), 5.4, INK); f.stroke(H([[0.27, -0.12], [0.34, -0.14], [0.42, -0.105]]), 4, cd.l, { op: 0.65 }); f.stroke(H([[0.35, -0.05], [0.4, 0.0], [0.42, 0.05]]), 3, VH.mid, { op: 0.85 });
    // the ear, burnt to a rag, falls to the cheek
    const e = H([[-0.02, -0.13], [0.09, -0.15], [0.17, -0.1], [0.25, -0.02], [0.33, 0.09], [0.35, 0.18, 1], [0.3, 0.17], [0.29, 0.25, 1], [0.23, 0.2], [0.19, 0.28, 1], [0.14, 0.18], [0.06, 0.08], [-0.01, -0.02]]), ed = f.part(e, F3.flesh(f, pal('#4b444b', { d: '#2c272f', dd: '#131016', l: '#7e757b' }), { inkW: 1.8, inkHeavy: 3.8, hatch: false, maxShade: 9 })); clip(f, ed, () => { HP([[-0.05, -0.08], [0.06, 0.0], [0.16, 0.14], [0.2, 0.3], [-0.05, 0.3]], '#1b171e', 0.7); f.stroke(H([[0.06, -0.11], [0.16, -0.02], [0.24, 0.12]]), 5, '#8d848a', { op: 0.5 }); f.stroke(H([[0.03, -0.06], [0.12, 0.06], [0.18, 0.18]]), 4, '#131016', { op: 0.7 }); }); f.line(H([[0.35, 0.18], [0.3, 0.17], [0.29, 0.25], [0.23, 0.2], [0.19, 0.28]]).map(q => add(q, [0, -2])), 2, VH.mid, { straight: true });
    tuft(H([[-0.05, -0.05], [-0.06, 0.02], [-0.05, 0.09], [-0.02, 0.15], [-0.03, -0.1]]), () => 2.6, () => 26);
    Q.smoke(f, H([[0.99, 0.02]])[0], 60, 8, 2, 0.35); Q.ash(f, [900 - 40, 1050], 44, 40, 7, 1.3); }
  f.bone('spine_1'); Q.ash(f, [380, 560], 150, 110, 10, 1.4);
  return F4tidy(f);
}
const F4tidy = f => Q.F4.tidy(f);
function violetEdge(f, a, b, n) { const m = 4; for (let i = 0; i < m; i++) { const p = lerp(a, b, i / m), q = lerp(a, b, (i + 1) / m), w = rnd(f, 7, 15), o = [add(p, mul(n, -2)), add(q, mul(n, -2)), add(q, mul(n, w)), add(p, mul(n, w * 0.8))].map(z => [...add(z, [rnd(f, -2, 2), rnd(f, -2, 2)]), 1]); f.flat(o, i % 2 ? '#332d36' : '#413a43', { stroke: INK, sw: 1.4 }); if (f.r() < 0.6) f.line([add(p, mul(n, -1)), add(q, mul(n, -1))], 2.4, f.r() < 0.4 ? VH.hot : VH.mid); } }
module.exports = { cinderHound, heroes: [{ key: 'cinder_hound', name: 'Cinder Hound', tier: 'large', w: 900, h: 1100, flip: true, build: cinderHound }] };
