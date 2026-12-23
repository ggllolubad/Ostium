// World IX, the Court Fool, redrawn (2026-12-23). "He kept the court laughing while the doors were sealed. It is the only joke he
// remembers." A small man sat down on the corner of the king's dais after the last joke, and the cold took him there: back round, head
// sunk, forearms on his knees, the marotte with the king's own face across his lap, looking up at whoever comes in with the grin still on.
// Built facing right, turned a third toward us, and the steps are turned with him: we see their near side, a strip of each riser and a
// strip of each tread. Only the corner he sits on is left: its back end is broken away and lies about as rubble, so nothing is cut off.
// near = his right. Layers: steps, far leg, far arm, slapstick, tunic, hood's cape, ruff, head, hood, its three points, near leg, marotte,
// near arm. Upper tread y 652, lower tread y 718, floor y 790.
'use strict';
const B = require('./kit_barrowC');
const { C, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd, form, fo } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790, DX = 54, DY = -17;

const ST = pal('#767b70', { d: '#474d49', dd: '#242a2b', l: '#a9ae9e' });
// a dressed stone face: tooled, cracked, stained from its foot
function face(f, q, P, o = {}) {
  form(f, q, { fill: P.c, shadow: P.d, light: P.l, shade: o.shade ?? 0.1, maxShade: o.ms ?? 10, inkW: 1.9, inkHeavy: 3.8, hatch: false, k: 0.5 }, () => {
    const b = E.bbox(q), w = b[2] - b[0], h = b[3] - b[1];
    if (o.foot !== false) { f.flat([[b[0] - 5, b[3] + 5], [b[0] - 5, b[1] + h * 0.62], [b[0] + w * 0.3, b[1] + h * 0.74], [b[0] + w * 0.62, b[1] + h * 0.6], [b[2] + 5, b[1] + h * 0.7], [b[2] + 5, b[3] + 5]], P.d, { op: 0.7 }); f.flat([[b[0] - 5, b[3] + 5], [b[0] - 5, b[1] + h * 0.82], [b[0] + w * 0.4, b[1] + h * 0.9], [b[2] + 5, b[1] + h * 0.84], [b[2] + 5, b[3] + 5]], P.dd, { op: 0.5 }); }
    for (let i = 0; i < w * h / 260; i++) { const x = rnd(f, b[0], b[2]), y = rnd(f, b[1], b[3]), l = rnd(f, 4, 10); f.stroke([[x, y], [x + l * 0.35, y - l * 0.5], [x + l * 0.6, y - l]], 1.7, i % 3 ? P.dd : P.l, { op: 0.42 }); } if (o.in) o.in(b); });
}
// a long-toed cloth shoe, A the ankle; the toe gone limp and turned up
function shoe(f, A, k, c, gy, toe = 1) { const F = q => q.map(z => [A[0] + z[0] * k, gy + z[1] * k, z[2]]);
  form(f, F([[-22, -44], [20, -46], [24, -30], [44, -20], [76, -13], [104, -12], [124, -20 * toe], [136, -38 * toe], [142, -34 * toe, 1], [134, -10 * toe], [116, 0], [60, 1], [-22, 1], [-27, -12]]), B.LE(f, c, { maxShade: 7, inkHeavy: 3.4 }), () => { f.flat(F([[-30, -50], [-6, -48], [0, -16], [30, -5], [120, -4], [120, 8], [-30, 8]]), c.d, { op: 0.75 }); f.flat(F([[24, -30], [48, -18], [92, -12], [60, -11], [30, -20]]), c.l, { op: 0.5 }); for (const y of [-38, -28]) fo(f, F([[-24, y], [0, y + 6], [22, y - 2]]), 5 * k, c); for (const x of [40, 62, 84]) f.stroke(F([[x, -20 + (x - 40) * 0.14], [x - 5, -10], [x - 3, -3]]), 2.2, c.dd, { op: 0.7 }); });
  const l = F([[-22, -42], [0, -37], [21, -44]]); f.line(l, 7, INK); f.line(l, 4, c.l); }
// a hawk-bell packed with ice
function bell(f, p, r) { const S = C.silver; f.line([add(p, [0, -r * 1.7]), add(p, [0, -r * 0.8])], r * 0.34, INK); form(f, ell(p, r, r * 1.02, 0, 12), { fill: S.c, shadow: S.d, light: S.l, shade: 0.42, maxShade: r * 0.5, inkW: 1.6, inkHeavy: 2.8, hatch: false }, () => { f.line([add(p, [-r, r * 0.06]), add(p, [0, r * 0.24]), add(p, [r, r * 0.02])], r * 0.2, INK, { op: 0.8 }); f.line([add(p, [-r, -r * 0.1]), add(p, [0, r * 0.06]), add(p, [r, -r * 0.14])], r * 0.13, S.l); f.flat([add(p, [-r * 0.12, r * 0.2]), add(p, [r * 0.16, r * 0.2]), add(p, [r * 0.1, r * 1.1]), add(p, [-r * 0.1, r * 1.1])], '#c6d8dc'); }); f.flat(ell(add(p, [r * 0.36, -r * 0.45]), r * 0.2, r * 0.14, 0.6, 7), S.h); W3.icicle(f, add(p, [0, r * 0.9]), r * 1.5, r * 0.26); }

function build() {
  const f = B.fig(9261, { groundY: GY, grimeY: 99999 }), FL = (p, c, op) => f.flat(p, c, { op });
  const sk = pal('#a9ab9f', { d: '#6b6e69', dd: '#363b3e', l: '#dedfd0' }), skF = pal('#83877d', { d: '#50554f', dd: '#2a2e30', l: '#abaea0' });
  const bo = pal('#aaa38c', { d: '#6b6656', dd: '#36352e', l: '#dad4bc' }), boF = pal('#7f7a69', { d: '#504d43', dd: '#292823', l: '#a7a18c' }), gr = pal('#57664f', { d: '#35412f', dd: '#1a211a', l: '#86977a' }), grF = pal('#43503e', { d: '#2a3328', dd: '#151a15', l: '#68775e' }), lt = pal('#5a4634', { d: '#342a21', dd: '#181411', l: '#8f745a' });
  const PV = [240, 616], TO = [238, 600], N = [310, 450], SN = [262, 474], SF = [330, 482], EN = [326, 556], WN = [412, 560], EF = [396, 556], WF = [462, 586];
  const HN = [240, 622], KN = [374, 556], AN = [372, 676], HF = [262, 614], KF = [408, 546], AF = [432, 664];
  f.joint('steps', [300, 652]).joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('marotte', [262, 592], 'pelvis').joint('hood', [330, 402], 'head').joint('point_1', [370, 384], 'hood').joint('point_2', [344, 376], 'hood').joint('point_3', [316, 384], 'hood');

  // ================= the corner of the dais
  f.bone('steps');
  B.soil(f, [306, GY - 2], 268, 12, { n: 26 });
  { const pt = (x, y, k = 0) => [x + DX * k, y + DY * k], T1 = 652, T2 = 720, X1 = 330, X2 = 500, tr = pal('#8f9486', { d: '#626860', dd: '#343a39', l: '#c4c8b6' }), ri = pal('#858a7c', { d: '#555b55', dd: '#2b3131', l: '#b9bdab' });
    const brk = [[96, T1, 1], [84, 668], [98, 684, 1], [76, 704], [66, 722, 1], [82, 740], [70, 760, 1], [58, 788, 1]];   // where the dais was broken away
    // lower stone: tread, riser, side
    face(f, [[...pt(X1 - 20, T2), 1], [...pt(X2, T2), 1], [...pt(X2, T2, 1), 1], [...pt(X1 - 20, T2, 1), 1]], tr, { foot: false }); face(f, [[...pt(X2, T2), 1], [...pt(X2, T2, 1), 1], [...pt(X2, GY - 1, 1), 1], [...pt(X2, GY + 2), 1]], ri);
    face(f, [[X1 - 40, T2, 1], [X2, T2, 1], [X2 + 2, GY + 2, 1], [X1 - 40, GY + 2, 1]], ST, { in: () => { f.line([[420, T2], [424, 750], [418, GY]], 3, INK); f.line([[423, T2 + 4], [427, 750], [421, GY]], 1.4, ST.l, { op: 0.6 }); } });
    // upper stone
    face(f, [[...pt(96, T1), 1], [...pt(X1, T1), 1], [...pt(X1, T1, 1), 1], [...pt(130, T1, 1), 1], [120, T1 - 8]], tr, { foot: false }); face(f, [[...pt(X1, T1), 1], [...pt(X1, T1, 1), 1], [...pt(X1, T2, 1), 1], [...pt(X1, T2), 1]], ri);
    face(f, [[X1, T1, 1], [X1 + 1, GY + 1, 1], [58, GY + 2, 1], ...brk.slice().reverse()], ST, { in: () => {
      // the courses and their joints; the broken core at the back end
      for (const l of [[[60, 724], [190, 721], [334, 723]], [[206, 652], [210, 690], [205, 722]], [[268, 722], [272, 756], [266, 792]], [[150, 722], [146, 760], [152, 792]]]) { f.line(l, 3.4, INK); f.line(l.map(q => add(q, l[0][0] === l[2][0] || Math.abs(l[0][0] - l[2][0]) < 20 ? [3, 0] : [0, 3])), 1.5, ST.l, { op: 0.65 }); }
      FL([[50, 640], [108, 650], [104, 690], [92, 712], [100, 742], [88, 796], [40, 796]], ST.dd, 0.6); for (const l of [[[98, 684], [122, 690], [138, 684]], [[82, 740], [112, 748], [128, 742], [140, 752]], [[250, 652], [242, 676], [256, 694], [246, 722]]]) { f.stroke(l, 3.6, INK, { op: 0.85 }); f.line(l.map(q => add(q, [1.6, 2])), 1.2, ST.l, { op: 0.6 }); }
      // the carved band under the king's tread: a worn plait
      { const st = k => Array.from({ length: 46 }, (_, i) => { const x = 104 + i * 5; return [x, 682 + 8.5 * Math.sin(x / 26 * Math.PI + k)]; }), run = (l, a0, b0) => { const q = l.slice(a0, b0); f.line(q, 6.4, ST.dd, { op: 0.8 }); f.line(q.map(z => add(z, [0.5, -1])), 3.2, i0 % 2 ? ST.l : '#99a08f', { op: 0.75 }); }; let i0 = 0; for (let i = 0; i < 45; i += 5) for (const k of i0++ % 2 ? [0, Math.PI] : [Math.PI, 0]) if (i !== 25) run(st(k), i, i + 7); } for (const y of [667, 697]) f.line([[104, y], [220, y + 1], [330, y]], 2, ST.dd, { op: 0.7 }); } });
    // rubble off the broken end, small toward the edge
    for (const [x, y, s, a] of [[40, 786, 24, 0.2], [84, 790, 17, -0.3], [14, 791, 11, 0.4], [112, 792, 10, 0.1], [566, 789, 12, 0.3], [584, 792, 7, 0]]) { const q = [[-1.1, 0.4, 1], [-0.9, -0.5, 1], [0.1, -0.9, 1], [1.0, -0.4, 1], [1.2, 0.45, 1]].map(z => add([x, y], rot([z[0] * s * rnd(f, 0.9, 1.1), z[1] * s * rnd(f, 0.85, 1.1)], a * 0.4))); face(f, q, ST, { foot: false, shade: 0.4, ms: s * 0.4 }); f.stroke([lerp(q[1], q[2], 0.1), lerp(q[1], q[2], 0.6), q[2], lerp(q[2], q[3], 0.7)].map(p => add(p, [0, 1])), s * 0.22, B.RI.c, { op: 0.9 }); }
    B.rime(f, [[100, 651], [150, 650], [196, 652]], 9); B.rime(f, [[438, 719], [470, 718], [500, 719]], 8); B.rime(f, [[352, 634], [384, 635]], 5); B.ice(f, [[118, 660, 22, 4], [170, 658, 30, 5], [314, 658, 26, 5], [470, 726, 24, 4], [494, 726, 34, 5]]); B.mould(f, [300, 772], 24, 13); B.mould(f, [458, 776], 18, 10); B.mould(f, [120, 716], 14, 8, { k: 0.8 });
    // the cup: where it rolled, what was in it frozen over the edge
    f.flat([[134, 647], [152, 642], [176, 646], [178, 654], [172, 668], [174, 694], [169, 697], [166, 672], [156, 658], [148, 676], [144, 674], [142, 656]], '#3f1f1f', { stroke: INK, sw: 1.6 }); f.stroke([[160, 648], [168, 660], [169, 688]], 3, '#8a4f49', { op: 0.8 });
    const S = C.silver, q = frame([152, 632], 1.38, 1); f.part(q([[-15, -20], [15, -20], [13, -4], [5, 6], [3, 18], [13, 24], [-13, 24], [-3, 18], [-5, 6], [-13, -4]]), { fill: S.c, shadow: S.d, light: S.l, shade: 0.4, maxShade: 6, inkW: 1.8, inkHeavy: 3.2, hatch: false }); f.flat(q(ell([0, -20], 15, 5, 0, 12)), S.dd, { stroke: INK, sw: 1.8 }); f.line(q([[8, -14], [7, -4], [3, 4]]), 2.4, S.h, { op: 0.8 }); }

  // ================= far leg: the hose's green half
  const hose = (n, H, K, A, c, w) => G.leg(f, H, K, [A[0] + 1, A[1] + 22], w, c, ['thigh_' + n, 'shin_' + n], { bp: [[0, 0.3, 0.06, 0.25], [1, 0.3, 0.2, 0.2]], bq: [[0, 0.4, 0.14, 0.25]] });
  hose('f', HF, KF, AF, grF, [76, 50, 30]); f.bone('foot_f'); shoe(f, AF, 0.78, pal('#465140', { d: '#2a3228', dd: '#151a15', l: '#6f7e63' }), 712, 1); f.bone('shin_f'); B.rime(f, [[392, 524], [410, 519], [428, 530]], 7);

  // ================= far arm: elbow on the far knee, the hand hanging
  F3.sleeve(f, SF, EF, lerp(EF, WF, 0.96), [50, 46, 44, 44, 34], boF, ['upperarm_f', 'forearm_f'], { full: 0.8 });
  f.bone('hand_f'); F3.hand(f, add(WF, [-2, 0]), 1.24, 66, skF, { curls: [0.24, 0.3, 0.36, 0.42], spread: 0.08, cdir: 1, thumb: [-0.5, 0.35], nailC: '#454740', flip: false });
  f.bone('forearm_f'); { const T = W3.rib([lerp(EF, WF, 0.72), lerp(EF, WF, 1.02)], [22, 23], 4), q = [...T.edge(0, 1, 1.05, 4), ...B.rags(f, [T.on(1, 1.05), T.on(1, 0), T.on(1, -1.05)], 9, norm(sub(WF, EF)), 7), ...T.edge(1, 0, -1.05, 4)]; form(f, q, B.CL(f, boF, { inkHeavy: 3 })); }

  // ================= near leg: bone hose, the knee out of it
  hose('n', HN, KN, AN, bo, [88, 58, 34]); f.bone('foot_n'); shoe(f, AN, 0.86, lt, 724, 1.05); B.rime(f, [[398, 703], [430, 711], [458, 711]], 6);
  f.bone('thigh_n'); { const c = [352, 566]; }
  // the bone half torn down the shin, the threads still across it
  f.bone('shin_n'); { const q = [[384, 584, 1], [391, 598], [389, 612, 1], [393, 628], [387, 650, 1], [380, 634, 1], [376, 640], [373, 616, 1], [377, 606], [374, 594, 1]]; form(f, q, B.SK(f, skF, { cast: false, inkW: 2.4, inkHeavy: 3.6 }), () => { FL([[370, 580], [380, 580], [379, 652], [370, 652]], skF.dd, 0.75); f.stroke([[386, 594], [387, 614], [385, 636]], 3, sk.l, { op: 0.6 }); }); for (const y of [598, 613, 628]) f.line([[374, y], [383, y + 3], [392, y - 1]], 1.3, bo.l); B.mould(f, [362, 648], 7, 10, { k: 0.8 }); }

  // ================= the slapstick through his belt behind
  f.bone('pelvis'); { const F = q => frame([214, 590], 1.12, 1)(q.map(z => [z[0] - 34, z[1], z[2]])); for (const [y, c] of [[-7, '#6f5d43'], [3, '#8b7654']]) form(f, F([[-78, y - 5, 1], [54, y - 4], [58, y + 1], [54, y + 6], [-78, y + 5, 1]]), { fill: c, shadow: C.wood.d, light: C.wood.l, shade: 0.4, maxShade: 4, inkW: 1.7, inkHeavy: 3, hatch: false }, () => B.grain(f, F([[-78, y]])[0], F([[54, y]])[0], 9, C.wood, 7, 1.5)); f.line(F([[34, -14], [36, 0], [34, 11]]), 8, INK); f.line(F([[34, -13], [36, 0], [34, 10]]), 4.6, lt.l); }

  // ================= the tunic: one round back, chequered halves, every check lying on it
  const hm = B.rags(f, [[344, 600], [330, 632], [286, 650], [240, 656], [196, 652], [168, 644]], 13, [-0.1, 1], 14);
  const g = [[336, 470], [318, 446], [288, 440], [248, 450], [214, 480], [194, 524], [188, 572], [178, 612], ...hm.slice().reverse(), [344, 592], [328, 566], [342, 526], [350, 494]];
  const RB = W3.rib([[262, 664], [252, 596], [248, 530], [276, 472], [322, 440]], [92, 74, 66, 56, 30], 9);
  split(f, () => { form(f, g, B.CL(f, bo, { inkHeavy: 4.2, maxShade: 12 }), () => {
    const nU = 8, nV = 7; for (let i = 0; i < nU; i++) for (let j = 0; j < nV; j++) { const v0 = 1.1 - 2.2 * j / nV, v1 = 1.1 - 2.2 * (j + 1) / nV, w = v => Math.sin(v * 1.35), half = j < 5; if ((i + j) % 2 === 0) { const q = RB.band(i / nU, (i + 1) / nU, w(v0), w(v1), 3).map(z => [z[0] + rnd(f, -1, 1), z[1] + rnd(f, -1, 1)]); f.flat(q, half ? '#4f6147' : '#7f7a64', { op: 0.94, k: 0.3 }); } }
    FL([[160, 670], [180, 560], [196, 510], [236, 446], [262, 452], [226, 520], [216, 580], [214, 670]], '#20261f', 0.42); FL([[160, 670], [176, 580], [190, 520], [214, 480], [204, 560], [192, 670]], '#11150f', 0.42); FL([[300, 470], [340, 478], [340, 520], [322, 552], [296, 540]], '#fff6dc', 0.13);
    for (const [l, w] of [[[[270, 452], [246, 510], [244, 580]], 11], [[[312, 458], [290, 520], [262, 584]], 11], [[[346, 510], [316, 556], [268, 594]], 11], [[[222, 486], [212, 540], [222, 590]], 9], [[[334, 566], [300, 590], [262, 600]], 9]]) fo(f, l, w, { c: '#7c7f6a', d: '#3d4438', dd: '#1e241d', l: '#b7b59d' }); for (const [l, w] of [[[[232, 606], [222, 630], [214, 654]], 10], [[[274, 606], [276, 632], [270, 654]], 10], [[[312, 600], [318, 620], [312, 644]], 9]]) fo(f, l, w, { c: '#7c7f6a', d: '#3d4438', dd: '#1e241d', l: '#b7b59d' }, { open: 1 });
    B.R.rot_(f, 160, 350, 630, 660, { op: 0.4, spots: 16 }); B.dust(f, g, 120, [[196, 520], [240, 450], [300, 440]], { reach: 0.6 }); });
    B.mould(f, [212, 566], 12, 24, { k: 0.95 }); B.mould(f, [300, 622], 20, 10, { k: 0.9 }); B.hole(f, 230, 634, 6);
  }, [['torso', side([260, 600], [0.05, -1], 130)], ['pelvis', side([260, 600], [-0.05, 1], 130)]]);
  f.bone('pelvis'); B.band(f, [[184, 588], [226, 604], [280, 604], [336, 582]], 12, lt, { stitch: false });

  // ================= the hood's cape, dagged, on the shoulders
  f.bone('torso');
  { const dg = B.rags(f, [[372, 506], [340, 516], [300, 520], [256, 518], [218, 502]], 19, [-0.05, 1], 15), c = [[366, 478], [346, 444], [312, 426], [272, 430], [236, 452], [214, 484], ...dg.slice().reverse()];
    form(f, c, B.CL(f, gr, { inkHeavy: 4, maxShade: 10 }), () => { FL([[200, 530], [210, 480], [250, 436], [286, 430], [260, 470], [250, 530]], gr.d, 0.75); FL([[200, 520], [212, 480], [232, 456], [230, 500], [220, 530]], gr.dd, 0.5); for (const [l, w] of [[[[296, 436], [268, 470], [250, 514]], 10], [[[318, 440], [304, 478], [296, 518]], 10], [[[342, 456], [340, 486], [346, 512]], 9]]) fo(f, l, w, gr, { open: 1 }); FL([[310, 446], [344, 460], [352, 490], [326, 484]], gr.l, 0.35); });
    B.rime(f, [[222, 470], [248, 443], [284, 428]], 10); B.ice(f, [[236, 520, 20, 4], [300, 532, 26, 5]]); }
  // the ruff, gone limp: folds of dirty linen falling out under the chin
  { for (let i = 0; i < 7; i++) { const t = i / 6, p = add(lerp([318, 452], [402, 500], t), [0, 10 * Math.sin(t * 3.1)]), a = 0.5 + 0.3 * t, F = frame(p, a, 1), l = 23 + 5 * Math.sin(i * 2.3); form(f, F([[-9, -14], [6, -13], [11, 2], [9, l], [2, l + 5, 1], [-3, l - 3], [-9, l + 3, 1], [-12, 4]]), B.CL(f, C.linen, { inkHeavy: 3, cast: i > 0 }), () => { FL(F([[-14, -14], [-3, -12], [-4, l + 5], [-14, l + 4]]), C.linen.d, 0.75); FL(F([[3, 0], [8, 2], [7, l - 4], [3, l - 2]]), C.linen.l, 0.5); }); } }

  // ================= the head, hanging forward: plaster-white paint over a dead man, and the grin
  f.bone('head');
  const HC = [374, 436], HA = 0.34, H = 108, hF = frame(HC, HA, H), h1 = p => hF([p])[0];
  { const pt = pal('#c9c8bb', { d: '#8b8d85', dd: '#4a4f50', l: '#efeee2' });
    F2.head(f, hF, pt, { gaunt: 0.8, old: 0.7, lid: 0.55, eye: '#b9c0b4', pupil: '#17191a', mouth: 'shut', ear: false, browCol: '#3d3f3a', browW: 3.6, brow: 'grief', lip: '#7a3a36', out: { chin: [0.42, 0.44], chin2: [0.36, 0.52], tip: [0.55, 0.13], under: [0.49, 0.18] },
      under: (L, S) => { S([[0.16, -0.24], [0.27, -0.13], [0.24, 0.02], [0.2, 0.2], [0.14, 0.04], [0.1, -0.1]], '#3a4540', 0.7); // the painted lozenge through the eye
        S([[0.0, 0.08], [0.12, 0.1], [0.18, 0.18], [0.12, 0.26], [0.0, 0.22]], '#7e4640', 0.32); } });
    // the grin: cut back past where a mouth stops, teeth green at the root, sores at the corner
    clip(f, hF([[0.2, -0.3], [0.5, -0.1], [0.56, 0.2], [0.46, 0.56], [-0.2, 0.56], [-0.2, 0]]), () => {
      const up = [[0.05, 0.115], [0.12, 0.2], [0.22, 0.245], [0.33, 0.245], [0.44, 0.225]], dn = [[0.05, 0.115], [0.09, 0.24], [0.19, 0.33], [0.31, 0.345], [0.43, 0.315]];
      f.stroke(hF([[0.0, 0.03], [0.02, 0.11], [0.0, 0.2]]), 4, '#6b6d67', { op: 0.7 }); f.flat(hF([...up, ...dn.slice().reverse()]), '#0f0f10', { stroke: '#5d2622', sw: 5 }); f.line(hF([...up, ...dn.slice().reverse()]), 1.8, INK);
      const n = 8; for (let i = 0; i < n; i++) { const t0 = 0.1 + i * 0.112, t1 = t0 + 0.1, P = (l, t) => { const k = Math.min(3.999, t * 4), j = Math.floor(k); return lerp(l[j], l[j + 1], k - j); }, u0 = P(up, t0), u1 = P(up, t1), d0 = P(dn, t0), d1 = P(dn, t1), miss = i === 3; if (!miss) { f.flat(hF([[...u0, 1], [...u1, 1], [...lerp(u1, d1, 0.56), 0], lerp(u0, d0, rnd(f, 0.5, 0.62))]), ['#b7b18c', '#a39f78', '#c2bb99'][i % 3], { stroke: INK, sw: 1.1 }); f.flat(hF([u0, u1, lerp(u1, d1, 0.2), lerp(u0, d0, 0.2)]), '#5d6a46', { op: 0.8 }); } f.flat(hF([[...lerp(u0, d0, 0.66), 0], [...lerp(u1, d1, 0.66), 0], d1, d0]), ['#958f6c', '#a8a27d'][i % 2], { stroke: INK, sw: 1 }); }
      // the paint cracked like plaster, whole flakes of it gone
      for (const l of [[[0.02, -0.34], [0.1, -0.26], [0.08, -0.16], [0.15, -0.1]], [[0.28, 0.05], [0.24, 0.12], [0.3, 0.18]], [[0.05, 0.02], [0.1, 0.07], [0.06, 0.13]], [[0.2, 0.4], [0.27, 0.42], [0.31, 0.5]], [[-0.04, 0.3], [0.04, 0.34], [0.06, 0.44], [0.12, 0.48]], [[0.3, -0.3], [0.33, -0.2], [0.38, -0.18]], [[0.45, 0.02], [0.42, 0.08], [0.46, 0.14]], [[0.1, 0.36], [0.16, 0.4], [0.14, 0.47]]]) { f.line(hF(l), 1.7, '#33383a', { op: 0.85 }); f.line(hF(l).map(q => add(q, [1.4, 1])), 0.9, '#fbfaf0', { op: 0.6 }); }
      for (const q of [[[0.24, 0.38], [0.31, 0.37], [0.34, 0.42], [0.27, 0.46]], [[0.0, 0.26], [0.05, 0.29], [0.04, 0.37], [-0.03, 0.36]]]) f.flat(hF(q.map(z => [...z, 1])), sk.d, { stroke: '#4a4f50', sw: 1 }); });
    B.mould(f, h1([0.03, 0.17]), 7, 6, { k: 0.6, n: 5 }); { const p = h1([0.49, 0.18]); W3.icicle(f, [p[0] - 2, p[1]], 12, 2.8); } }

  // ================= the hood, drawn up round the face; three points fallen forward with the weight of their bells
  f.bone('hood');
  const poly = [[0.3, -0.4], [0.16, -0.6], [-0.1, -0.7], [-0.38, -0.62], [-0.58, -0.4], [-0.66, -0.08], [-0.6, 0.24], [-0.44, 0.46], [-0.2, 0.62], [0.06, 0.66], [0.14, 0.56], [-0.02, 0.44], [-0.12, 0.24], [-0.14, 0.0], [-0.08, -0.2], [0.06, -0.33], [0.2, -0.36]];
  form(f, hF(poly), B.CL(f, bo, { inkHeavy: 4.2, maxShade: 10 }), () => { FL(hF([[0.36, -0.4], [0.1, -0.7], [-0.2, -0.8], [-0.3, -0.5], [-0.08, -0.36], [0.1, -0.33]]), gr.c, 0.96); FL(hF([[-0.74, -0.5], [-0.42, -0.64], [-0.4, -0.2], [-0.34, 0.3], [-0.16, 0.68], [-0.74, 0.6]]), bo.d, 0.75); FL(hF([[-0.74, -0.3], [-0.58, -0.3], [-0.52, 0.2], [-0.36, 0.56], [-0.74, 0.5]]), bo.dd, 0.5);
    for (const [l, w] of [[[[-0.1, -0.66], [-0.3, -0.36], [-0.32, 0.0]], 10], [[[-0.16, -0.22], [-0.36, 0.06], [-0.44, 0.34]], 10], [[[-0.12, 0.22], [-0.26, 0.4], [-0.3, 0.54]], 8], [[[0.16, -0.56], [0.02, -0.46], [-0.1, -0.3]], 8]]) fo(f, hF(l), w, bo); });
  { const l = hF([[0.32, -0.38], [0.18, -0.37], [0.04, -0.33], [-0.09, -0.2], [-0.15, 0.0], [-0.13, 0.24], [-0.06, 0.38], [0.04, 0.5]]); f.line(l, 11, INK); f.line(l, 7, bo.c); f.line(l.map(q => add(q, [1.4, -1.4])), 2, bo.l, { op: 0.8 }); }
  B.rime(f, hF([[-0.56, -0.42], [-0.36, -0.63], [-0.1, -0.71], [0.12, -0.62]]), 11); B.mould(f, h1([-0.48, 0.14]), 10, 13, { k: 0.9 });
  const point = (b, pts, ws, c, r) => { f.bone(b); const T = W3.rib(pts, ws, 8), end = T.on(1, 0); form(f, [...T.edge(0, 1, 1, 18), ...T.edge(1, 0, -1, 18)], B.CL(f, c, { inkHeavy: 3.6, maxShade: 6 }), () => { FL(T.band(0, 1, -0.2, -1.2), c.d, 0.75); FL(T.band(0, 1, -0.6, -1.2), c.dd, 0.5); for (const u of [0.2, 0.38, 0.56, 0.74]) fo(f, [T.on(u - 0.05, 0.9), T.on(u, 0), T.on(u + 0.06, -0.8)], 6, c); }); bell(f, add(end, [0, r * 1.5]), r); return T; };
  { const T = point('point_3', [h1([-0.3, -0.52]), h1([-0.62, -0.5]), h1([-0.84, -0.12]), h1([-0.82, 0.34])], [22, 21, 14, 5], gr, 9.5); f.bone('point_3'); B.rime(f, [T.on(0.32, 1), T.on(0.18, 1), T.on(0.02, 1)], 7); }
  { const T = point('point_2', [h1([-0.12, -0.6]), h1([0.02, -0.78]), h1([-0.02, -0.4]), add(h1([-0.02, -0.1]), [-6, 8]), add(h1([-0.04, 0.2]), [-14, 22])], [18, 22, 17, 12, 5], bo, 9); }
  { const T = point('point_1', [h1([0.12, -0.5]), h1([0.42, -0.66]), h1([0.66, -0.36]), add(h1([0.7, 0.02]), [0, 6]), add(h1([0.66, 0.3]), [-4, 20])], [18, 22, 17, 11, 5], gr, 9.5); f.bone('point_1'); B.rime(f, [T.on(0.1, 1), T.on(0.24, 1), T.on(0.4, 1)], 7); }

  // ================= the marotte across his lap: the king, face up, his crown the heaviest thing on it
  f.bone('marotte');
  { const a = [214, 612], b = [430, 528], an = Math.atan2(b[1] - a[1], b[0] - a[0]), T = W3.rib([a, lerp(a, b, 0.5), b], [6, 6.6, 6.2], 8), wd = pal('#84714f', { d: '#4b3e2c', dd: '#241d16', l: '#b8a37a' });
    form(f, [...T.edge(0, 1, 1, 16), ...T.edge(1, 0, -1, 16)], { fill: wd.c, shadow: wd.d, light: wd.l, shade: 0.4, maxShade: 4, inkW: 1.8, inkHeavy: 3.4, hatch: false }, () => { B.grain(f, a, b, 12, wd, 16, 1.6); for (let u = 0.04; u < 0.96; u += 0.13) { f.line([T.on(u, 1.2), T.on(u + 0.045, -1.2)], 4.4, gr.c, { op: 0.9 }); f.line([T.on(u + 0.012, 1.2), T.on(u + 0.057, -1.2)], 1, gr.l, { op: 0.7 }); } });
    const F = q => q.map(z => { const r = add(b, rot([z[0], z[1]], an)); return z[2] ? [...r, 1] : r; }), S = C.silver;
    // a ruffle where stick and neck meet, then the head lying on its nape, nose to the roof
    form(f, F([[-6, -14], [4, -20, 1], [6, -10], [14, -14, 1], [12, 0], [15, 13, 1], [5, 11], [3, 20, 1], [-6, 13]]), B.CL(f, C.linen, { inkHeavy: 2.8, cast: false }));
    form(f, F([[8, -12], [13, -26], [24, -30], [30, -27], [32, -23], [38, -27], [42, -41], [47, -40], [50, -26], [58, -27], [70, -23], [76, -12], [76, 14], [64, 24], [40, 24], [22, 17], [10, 12]]), { fill: wd.c, shadow: wd.d, light: wd.l, shade: 0.16, maxShade: 6, inkW: 1.8, inkHeavy: 3.6, hatch: false }, () => { FL(F([[4, 6], [30, 6], [60, 10], [80, 8], [80, 30], [4, 30]]), wd.d, 0.8); FL(F([[8, -16], [22, -30], [32, -23], [36, -10], [26, 2], [10, 4]]), wd.dd, 0.7); for (let i = 0; i < 6; i++) f.stroke(F([[10 + i * 4, -22 + i], [12 + i * 4, -8], [14 + i * 3, 4]]), 2, i % 2 ? wd.l : INK, { op: 0.6 }); f.stroke(F([[31, -23], [36, -17], [33, -13]]), 2.4, INK); f.stroke(F([[49, -19], [55, -16], [61, -19]]), 3, INK); f.stroke(F([[50, -23], [56, -21], [63, -23]]), 2, INK, { op: 0.7 }); FL(F([[40, -20], [46, -34], [50, -26], [48, -16], [42, -12]]), wd.l, 0.6); f.stroke(F([[50, 4], [58, -2], [62, 6], [56, 12]]), 2, INK, { op: 0.7 }); });
    form(f, F([[66, -26, 1], [98, -36, 1], [87, -20], [102, -14, 1], [88, -4], [104, 6, 1], [88, 12], [98, 28, 1], [66, 24, 1], [70, 0]]), { fill: S.c, shadow: S.d, light: S.l, shade: 0.3, maxShade: 6, inkW: 1.8, inkHeavy: 3.4, hatch: false }, () => { FL(F([[66, 4], [104, 4], [104, 30], [66, 30]]), S.d, 0.75); f.line(F([[72, -26], [76, 0], [72, 24]]), 2, S.dd, { op: 0.8 }); f.line(F([[79, -28], [83, -6]]), 2, S.h, { op: 0.8 }); });
    B.rime(f, F([[14, -28], [28, -31]]), 5); B.rime(f, F([[74, -29], [96, -37]]), 6); B.ice(f, [[...F([[44, 24]])[0], 18, 3.6], [...F([[84, 20]])[0], 24, 4]]); }

  // ================= near arm: elbow on the thigh, the forearm over the stick, the hand hung off the knee
  F3.sleeve(f, SN, EN, lerp(EN, WN, 0.94), [62, 56, 50, 50, 38], gr, ['upperarm_n', 'forearm_n'], { full: 0.8 });
  f.bone('forearm_n'); { const T = W3.rib([lerp(EN, WN, 0.7), lerp(EN, WN, 0.98)], [23, 24], 4), q = [...T.edge(0, 1, 1.05, 4), ...B.rags(f, [T.on(1, 1.05), T.on(1, 0), T.on(1, -1.05)], 10, norm(sub(WN, EN)), 7), ...T.edge(1, 0, -1.05, 4)]; form(f, q, B.CL(f, gr, { inkHeavy: 3.2 }), () => FL(T.band(0, 1.2, -0.2, -1.2), gr.dd, 0.5)); B.ice(f, [[326, 580, 24, 5], [344, 582, 16, 4]]); }
  f.bone('hand_n'); { F3.hand(f, add(WN, [-2, 0]), 1.02, 72, sk, { curls: [0.2, 0.28, 0.34, 0.44], spread: 0.09, cdir: 1, thumb: [-0.45, 0.4], nailC: '#454740' });
    // bells on a string at the wrist
    const l = [[404, 540], [411, 552], [412, 572], [404, 580]]; f.line(l, 5, INK); f.line(l, 2.6, '#a59a77'); for (const [x, y, r] of [[411, 548, 5], [415, 561, 5.4], [410, 575, 5]]) { const S = C.silver; f.flat(ell([x, y], r, r, 0, 10), S.c, { stroke: INK, sw: 1.5 }); f.flat(ell([x - 1, y + 1.4], r * 0.6, r * 0.4, 0, 8), S.d); f.flat(ell([x + r * 0.35, y - r * 0.4], r * 0.28, r * 0.2, 0, 6), S.h); } }
  f.bone('forearm_n'); B.patch(f, add(EN, [4, 2]), 0.2, 14, 12, bo, '#d9d2b4'); f.bone('upperarm_n'); B.rime(f, [[238, 470], [250, 455], [272, 450]], 8);
  return W3.tidy(f);
}
module.exports = { build, heroes: [{ key: 'court_fool', name: 'Court Fool', tier: 'human', w: 600, h: 820, flip: true, build }] };
