// World IX, the Gravedigger, redrawn (2026-12-23). "He dug graves in the barrow until there was no floor left. Then he started on the
// walls." An old labourer, all back and forearms: his weight is over the near foot on the spade's shoulder, both fists haul the shaft
// down into ground like iron. A notch in the shaft for every grave. Grave earth has frozen on his shoulders and things have come up in it.
// Built facing right, chest turned to us: near = his right. The blade lies across his front, so we see it on the slant: the near tread is
// left of the shaft and the near foot is on it, in front of the shaft. Layers: mattock, far leg, far arm, spade, far hand, near leg,
// tunic, belt, lime sack, rope hank, head, near arm (through the hank), near hand.
'use strict';
const B = require('./kit_barrowC');
const { C, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd, form, fo } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;

function clodsAt(f, L) { for (const [x, y, s] of L) { const q2 = [[-1.1, 0.5, 1], [-0.8, -0.4], [-0.1, -0.8, 1], [0.7, -0.5], [1.15, 0.2], [0.8, 0.6, 1]].map(z => [x + z[0] * s * rnd(f, 0.85, 1.15), y + z[1] * s * rnd(f, 0.8, 1.1), z[2]]); form(f, q2, { fill: '#3b382d', shadow: '#1d1d19', light: '#625c48', shade: 0.4, maxShade: 6, inkW: 1.6, inkHeavy: 3, hatch: false }); f.stroke([[x - s * 0.6, y - s * 0.4], [x, y - s * 0.72], [x + s * 0.6, y - s * 0.45]], s * 0.24, B.RI.c, { op: 0.85 }); } }
function build() {
  const f = B.fig(9241, { groundY: GY, grimeY: 99999 }), FL = (p, c, op) => f.flat(p, c, { op });
  const sk = pal('#a4a798', { d: '#666a62', dd: '#33383a', l: '#d8dac8' }), skF = pal('#858a7e', { d: '#51574f', dd: '#2a2f30', l: '#aeb2a2' });
  const tn = pal('#6b6b55', { d: '#424436', dd: '#1f211c', l: '#9c9b7c' }), tnF = pal('#50523f', { d: '#33352a', dd: '#191b17', l: '#777860' });
  const hs = pal('#4a463c', { d: '#2c2a25', dd: '#151513', l: '#78725f' }), hsF = pal('#37342d', { d: '#22211d', dd: '#111110', l: '#59554a' }), sh = pal('#4e3d2e', { d: '#2c231c', dd: '#141110', l: '#80684e' }), shF = pal('#3a2f26', { d: '#231d19', dd: '#110f0e', l: '#5d4e3e' });
  const ash = pal('#8a7452', { d: '#4d3f2d', dd: '#241d16', l: '#c0a878' }), I = C.steel;
  const PV = [264, 502], TO = [262, 474], N = [366, 336], SN = [312, 372], SF = [372, 380], HN = [286, 510], AN = [432, 660], HF = [252, 506], AF = [122, 730];
  const sB = [474, 712], sT = [520, 176], sa = Math.atan2(sT[1] - sB[1], sT[0] - sB[0]), at = y => lerp(sB, sT, (y - sB[1]) / (sT[1] - sB[1])), CF = at(366), CN = at(452);
  const WN = add(CN, [-44, 2]), WF0 = add(CF, [-40, 6]), WF = add(CF, [-35, 22]), EN = B.ik(SN, WN, 104, 100, 1), EF = B.ik(SF, WF, 86, 84, 1), EF0 = B.ik(SF, WF0, 86, 84, 1), KN = B.ik(HN, AN, 152, 142, -1), KF = B.ik(HF, AF, 138, 134, -1);
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('spade', WF, 'hand_f').joint('mattock', [282, 356], 'torso').joint('rope', [318, 340], 'torso').joint('sack', [214, 506], 'pelvis').joint('skirt', PV, 'pelvis');

  f.bone('root'); B.soil(f, [150, GY - 3], 92, 9, { n: 9 }); B.soil(f, [478, GY - 3], 92, 11, { n: 12 });

  // ================= the mattock on his back: the helve up by his ear, the head low behind his hip
  f.bone('mattock');
  { const a = [322, 292], b = [150, 516], u = norm(sub(b, a)), v = [-u[1], u[0]], F = (x, y) => add(add(b, mul(v, x)), mul(u, y)), P = q => q.map(z => z[2] ? [...F(z[0], z[1]), 1] : F(z[0], z[1]));
    const T = W3.rib([a, lerp(a, b, 0.4), lerp(a, b, 0.8), F(0, 16)], [7, 6.4, 7.4, 9.5], 8); form(f, T.band(0, 1, 1, -1, 20), { fill: ash.c, shadow: ash.d, light: ash.l, shade: 0.4, maxShade: 5, inkW: 1.7, inkHeavy: 3.2, hatch: false }, () => { for (let i = 0; i < 16; i++) { const t = f.r(), s = rnd(f, -0.8, 0.8); f.stroke([T.on(t, s), T.on(t + 0.05, s), T.on(t + 0.1, s)], 1.5, i % 3 ? ash.dd : ash.l, { op: 0.6 }); } });
    // the head: an eye round the helve, a pick drawn out to a point behind him, an adze blade the other way
    const irn = (q, more) => form(f, P(q), { fill: I.c, shadow: I.d, light: I.l, shade: 0.34, maxShade: 6, inkW: 1.8, inkHeavy: 3.4, hatch: false, k: 0.85 }, () => { for (let i = 0; i < 7; i++) { const bb = E.bbox(q), p = [rnd(f, bb[0], bb[2]), rnd(f, bb[1], bb[3])]; FL(P(ell(p, rnd(f, 3, 9), rnd(f, 2, 4), 0.2, 7)), i % 2 ? '#74482f' : '#4c3226', 0.6); } if (more) more(); });
    irn([[-11, -10], [-46, -12], [-86, -6], [-122, 12, 1], [-84, 9], [-46, 10], [-11, 12]], () => f.line(P([[-20, -6], [-60, -6], [-100, 0]]), 1.8, I.h, { op: 0.7 }));
    irn([[11, -9], [40, -8], [70, -2], [84, 8, 1], [80, 20, 1], [58, 12], [34, 10], [11, 12]], () => f.line(P([[82, 10], [77, 18]]), 2, I.h, { op: 0.8 })); irn([[-15, -16, 1], [15, -15, 1], [16, 16, 1], [-15, 17, 1]]);
    f.line(P([[-8, 0], [8, 1]]), 2, INK, { op: 0.6 }); B.rime(f, P([[-116, 8], [-80, -5], [-44, -12], [-16, -14]]), 7); B.earth(f, F(30, 4), F(84, 12), 8, 0.1, 9, { k: 0.9 }); }

  // ================= legs
  const leg = (n, H, K, A, c, w, far) => {
    G.leg(f, H, K, A, w, c, ['thigh_' + n, 'shin_' + n], { bp: [[0, 0.32, 0.1, 0.25], [1, 0.28, 0.14, 0.2]], slump: false, after: T => { for (const [t, v] of [[0.55, 0.2], [1.4, -0.3]]) f.line([T.at(t, v - 0.2), T.at(t + 0.05, v), T.at(t + 0.04, v + 0.24)], 1.6, c.l, { op: 0.4 }); } });
    // the hose tied below the knee: twine biting in, the cloth blowsing over it
    f.bone('shin_' + n); const u = 0.17, l = v => [lp(K, A, u + v, w[1] * 0.54), lp(K, A, u + v + 0.05, 0), lp(K, A, u + v, -w[1] * 0.54)]; for (const v of [0, 0.045]) { f.line(l(v), 5.6, INK); f.line(l(v), 2.9, far ? '#7d745a' : '#a59a77'); } const kn = lp(K, A, u + 0.06, far ? 4 : -6); for (const s of [-1, 1]) B.cord(f, [kn, add(kn, [s * 5, 9]), add(kn, [s * 7 + 2, 22])], 2.2, far ? '#7d745a' : '#a59a77');
    B.earth(f, K, A, w[2] * 0.5, 0.42, far ? 20 : 26); };
  leg('f', HF, KF, AF, hsF, [84, 60, 38], true);
  f.bone('foot_f'); B.turned(f, 0.3, [AF[0] + 62, GY - 3], () => { G.boot(f, AF, 0.98, shF, GY - 3, { h: 58 }); B.earth(f, [AF[0] - 16, GY - 14], [AF[0] + 70, GY - 8], 7, 0, 16); B.rime(f, [[146, 756], [172, 766], [196, 775]], 6); });

  // ================= far arm: up to the shaft, the sleeve gone at the elbow
  { const far = (EF, WF) => { F3.sleeve(f, SF, EF, lerp(EF, WF, 0.26), [58, 54, 50, 50, 46], tnF, ['upperarm_f', 'forearm_f'], { full: 0.5 });
  B.bare(f, EF, WF, [22, 25, 19, 14], skF, 'forearm_f', tnF, { cu: 0.24 }); }; require('./kit_fist').aside(f, () => far(EF, WF), () => far(EF0, WF0)); }

  // ================= the spade: ash shaft, a wooden blade shod with iron, half of it in the ground
  f.bone('hand_f'); require('./kit_fist').aside(f, () => 0, () => require('./kit_poseA').clasp(f, CF, sa + Math.PI, WF0, 48, 8, skF, { view: 'tips', part: 'under', wrist: 14 }));
  f.bone('spade');
  { const q = [[446, 716], [462, 706], [488, 706], [504, 713], [505, 750], [500, 790], [452, 790], [447, 750]], bl = [[...[444, 716], 1], [462, 704], [488, 704], [...[506, 712], 1], [506, 750], [...[501, 792], 1], [...[450, 792], 1], [445, 750]];
    form(f, [[506, 712, 1], [514, 709, 1], [513, 750], [508, 792, 1], [500, 792, 1], [505, 750]], { fill: ash.d, shadow: ash.dd, shade: 0.3, inkW: 1.6, inkHeavy: 2.8, hatch: false });
    form(f, bl, { fill: '#84704f', shadow: ash.d, light: ash.l, shade: 0.24, maxShade: 9, inkW: 1.9, inkHeavy: 3.6, hatch: false }, () => { FL([[440, 700], [458, 700], [456, 800], [440, 800]], ash.d, 0.75); B.grain(f, [476, 706], [476, 792], 60, ash, 22, 1.8); FL([[486, 714], [500, 716], [499, 748], [488, 748]], ash.l, 0.4); });
    form(f, [[443, 746, 1], [458, 752], [474, 760], [492, 752], [507, 744, 1], [502, 794, 1], [449, 794, 1]], { fill: I.c, shadow: I.d, light: I.l, shade: 0.3, maxShade: 7, inkW: 1.8, inkHeavy: 3.2, hatch: false }, () => { for (let i = 0; i < 9; i++) FL(ell([rnd(f, 446, 506), rnd(f, 750, 790)], rnd(f, 4, 9), rnd(f, 2, 5), 0.3, 7), i % 2 ? '#74482f' : '#4c3226', 0.65); f.line([[448, 750], [474, 764], [502, 749]], 2, I.h, { op: 0.7 }); }); G.rivets(f, [[453, 757], [474, 770], [496, 756]], 2.6, I);
    const T = W3.rib([at(724), at(560), at(380), at(178)], [10.5, 8.4, 8, 8.6], 10); form(f, [...T.band(0, 1, 1, -1, 30)], { fill: ash.c, shadow: ash.d, light: ash.l, shade: 0.4, maxShade: 5, inkW: 1.8, inkHeavy: 3.4, hatch: false }, () => { for (let i = 0; i < 44; i++) { const t = f.r(), s = rnd(f, -0.8, 0.8); f.stroke([T.on(t, s), T.on(t + 0.025, s + 0.05), T.on(t + 0.05, s)], 1.5, i % 3 ? ash.dd : ash.l, { op: 0.6 }); } for (const [y0, y1] of [[410, 330], [500, 420]]) f.stroke([at(y0), at((y0 + y1) / 2), at(y1)].map(p => add(p, [2.4, 0])), 6, '#d8c596', { op: 0.4 }); FL(T.band(0, 0.12, 1, -1), '#1b1913', 0.5); });
    // a notch for every grave: fives and a stroke, running out of room at the top
    let n = 0; for (let y = 640; y > 192; y -= (++n % 5 ? 8.2 : 14)) { if ((y > 420 && y < 484) || (y > 334 && y < 398)) continue; const p = at(y), t = (sB[1] - y) / (sB[1] - sT[1]); f.flat([[...add(p, [-9.4, -2.2]), 1], [...add(p, [-1.2, 0.4]), 1], [...add(p, [-9.2, 2.6]), 1]], '#17130f'); f.line([add(p, [-9, 3]), add(p, [-2, 1.8])], 1.1, ash.l, { op: 0.8, straight: true }); }
    { const p = T.on(1, 0); form(f, [[p[0] - 24, p[1] + 5], [p[0] - 27, p[1] - 5], [p[0] - 18, p[1] - 11], [p[0] + 16, p[1] - 9], [p[0] + 25, p[1] - 2], [p[0] + 23, p[1] + 9], [p[0] + 8, p[1] + 10], [p[0] - 10, p[1] + 9]], { fill: ash.c, shadow: ash.d, light: ash.l, shade: 0.42, maxShade: 6, inkW: 1.8, inkHeavy: 3.4, hatch: false }, () => { for (let i = 0; i < 8; i++) { const x = rnd(f, -22, 12), y = rnd(f, -8, 6); f.stroke([[p[0] + x, p[1] + y], [p[0] + x + 7, p[1] + y + 0.6], [p[0] + x + 14, p[1] + y + 1]], 1.5, i % 3 ? ash.dd : ash.l, { op: 0.6 }); } }); B.rime(f, [[p[0] - 24, p[1] - 6], [p[0] - 2, p[1] - 11], [p[0] + 22, p[1] - 5]], 7); }
    // iron strap where shaft and blade are let into each other; ground heaved up round the blade
    { const p = at(690), F = frame(p, sa + Math.PI / 2, 1); form(f, F([[-13, -7, 1], [13, -7, 1], [13, 7, 1], [-13, 7, 1]]), { fill: I.c, shadow: I.d, light: I.l, shade: 0.36, maxShade: 4, inkW: 1.6, inkHeavy: 2.8, hatch: false }); G.rivets(f, F([[4, 0]]), 2.4, I); }
    clodsAt(f, [[466, 782, 7], [490, 784, 8]]); }
  f.bone('hand_f'); require('./kit_fist').aside(f, () => require('./kit_fist').grasp(f, WF, CF, sa, 45, { h: '#c6cabb', l: skF.l, b: skF.c, s: skF.d, d: skF.dd }, { side: 'r', view: 'palm', el: EF, name: 'digger f' }), () => require('./kit_poseA').clasp(f, CF, sa + Math.PI, WF0, 48, 8, skF, { view: 'tips', part: 'over' }));

  // the earth he has thrown up, heaped against the blade on our side: his heel is on it, and it bears him when the spade comes out
  f.bone('root'); { const o = [[352, 792], [366, 768], [384, 744], [404, 724], [426, 716], [446, 722], [458, 742], [470, 768], [486, 792]]; form(f, o, { fill: '#3b382d', shadow: '#1d1d19', light: '#625c48', shade: 0.24, maxShade: 12, inkW: 1.8, inkHeavy: 3.8, hatch: false, k: 0.8 }); clodsAt(f, G.strew(f, o.map(q => lerp([420, 764], q, 0.86)), 15).sort((p, q) => p[1] - q[1]).map(p => [p[0], p[1] + 3, rnd(f, 7, 10) + (p[1] - 716) * 0.06])); }

  // ================= near leg: up, the arch of the shoe on the tread
  leg('n', HN, KN, AN, hs, [94, 70, 42], false);
  f.bone('foot_n'); { const y = 716; G.boot(f, AN, 0.98, sh, y, { h: 60 }); B.earth(f, [AN[0] - 22, y - 16], [AN[0] + 76, y - 8], 11, 0, 24); B.rime(f, [[AN[0] + 22, 680], [AN[0] + 48, 692], [AN[0] + 72, 702]], 6); const z = [[AN[0] - 16, y - 34], [AN[0] + 6, y - 24], [AN[0] + 30, y - 30]]; f.line(z, 6, INK); f.line(z, 3, '#a59a77'); }
  f.bone('thigh_n'); { const c = lerp(HN, KN, 0.84); B.patch(f, add(c, [0, 12]), 0.12, 15, 12, pal('#7c7a66', { d: '#4c4b40', dd: '#26261f', l: '#aaa78c' })); }

  // ================= the tunic: one coarse body over a bent back, hitched through the belt, its skirt lying on the raised thigh
  const hemP = [[398, 504], [394, 556], [352, 590], [300, 604], [250, 612], [206, 604], [180, 590]], hm = B.hem(f, hemP, 20, [-0.08, 1]);
  const g = [[378, 352], [360, 330], [330, 320], [292, 330], [254, 358], [226, 400], [214, 442], [212, 478], [204, 510], [188, 548], ...hm.slice().reverse(), [398, 504], [374, 492], [364, 470], [382, 436], [392, 404], [388, 376]];
  split(f, () => { form(f, g, B.CL(f, tn, { inkHeavy: 4, maxShade: 12 }), () => {
    FL([[170, 640], [186, 520], [206, 470], [206, 400], [262, 340], [286, 352], [262, 410], [254, 470], [250, 520], [234, 640]], tn.d, 0.75); FL([[170, 640], [184, 540], [206, 480], [210, 410], [232, 380], [238, 430], [230, 490], [212, 560], [206, 640]], tn.dd, 0.5);
    FL([[348, 372], [380, 372], [390, 402], [374, 446], [352, 444], [340, 408]], tn.l, 0.42); FL([[318, 516], [372, 506], [394, 530], [370, 574], [326, 590], [312, 560]], tn.l, 0.32);
    // the back pulled long by the stoop, the belly slack over the belt, the skirt breaking over the thigh
    for (const [l, w] of [[[[300, 346], [270, 392], [258, 450]], 11], [[[338, 344], [306, 398], [284, 458]], 11], [[[384, 400], [350, 436], [308, 462]], 10], [[[376, 450], [346, 462], [312, 470]], 8], [[[244, 384], [240, 424], [246, 460]], 8]]) fo(f, l, w, tn);
    for (const [l, w] of [[[[250, 506], [236, 552], [226, 606]], 12], [[[282, 510], [276, 556], [270, 606]], 12], [[[316, 508], [322, 546], [318, 596]], 11], [[[352, 502], [372, 524], [380, 560]], 10], [[[222, 500], [208, 548], [198, 594]], 9]]) fo(f, l, w, tn, { open: 1, grow: 0.8 });
    B.R.rot_(f, 180, 400, 572, 616, { op: 0.6, spots: 18 }); for (let i = 0; i < 60; i++) { const p = [rnd(f, 190, 390), 612 - Math.pow(f.r(), 1.5) * 120], r = rnd(f, 1, 2.6); f.stroke([p, add(p, [rnd(f, -2, 2), r * 1.6]), add(p, [rnd(f, -2, 2), r * 3.2])], r * 1.3, ['#24231d', '#3a372b', '#15150f'][i % 3], { op: 0.75 }); } B.dust(f, g, 90, [[226, 400], [292, 330], [360, 330]], { reach: 0.5 }); });
    B.hole(f, 262, 582, 7); B.hole(f, 340, 566, 6); B.patch(f, [232, 540], 0.2, 13, 15, pal('#7f735a', { d: '#4f4739', dd: '#28241e', l: '#aea080' })); B.mould(f, [352, 424], 12, 9, { k: 0.8 });
  }, [['torso', side([285, 492], [0, -1], 120)], ['skirt', side([285, 492], [0, 1], 120)]]);

  // the hitch: a fist of tunic pulled up through the belt at the front of the hip
  f.bone('pelvis'); B.band(f, [[210, 484], [246, 500], [306, 504], [368, 486]], 15, B.R.M.leather, { stitch: false });
  { const h = [[312, 496], [318, 470], [338, 462], [356, 474], [356, 496], [364, 520], [346, 534], [328, 526], [316, 516]]; form(f, h, B.CL(f, tn, { inkHeavy: 3 }), () => { fo(f, [[330, 466], [328, 492], [334, 526]], 7, tn); fo(f, [[346, 466], [346, 494], [352, 526]], 7, tn); FL([[308, 506], [368, 498], [368, 512], [310, 520]], tn.dd, 0.4); }); f.line([[312, 502], [336, 507], [360, 500]], 9, INK); f.line([[312, 502], [336, 507], [360, 500]], 5.6, B.R.M.leather.c); f.line([[314, 500.4], [336, 505], [358, 498.4]], 1.3, B.R.M.leather.l); }

  // ================= the sack of lime: hung plumb from the belt, a slit in it, the white running down
  f.bone('sack');
  { B.cord(f, [[222, 492], [214, 508], [208, 520]], 3, '#a59a77'); B.cord(f, [[204, 488], [206, 506], [208, 520]], 3, '#8b8163'); const s = [[196, 522], [208, 518], [221, 523], [232, 548], [236, 580], [226, 602], [206, 608], [186, 600], [178, 578], [184, 548]], ln = pal('#a09a86', { d: '#66624f', dd: '#33322b', l: '#d6d0ba' });
    form(f, s, B.CL(f, ln, { inkHeavy: 3.6, maxShade: 10 }), () => { FL([[176, 610], [180, 540], [200, 520], [204, 560], [198, 612]], ln.d, 0.75); fo(f, [[206, 522], [198, 552], [196, 588]], 8, ln); fo(f, [[212, 522], [222, 552], [220, 580]], 7, ln); FL([[196, 596], [214, 590], [234, 582], [232, 612], [190, 614]], ln.dd, 0.4); for (let i = 0; i < 20; i++) { const p = [rnd(f, 196, 230), rnd(f, 566, 604)]; FL(ell(p, rnd(f, 1.4, 3.6), rnd(f, 1, 2.4), 0, 6), '#e6e6da', 0.75); } });
    f.flat([[210, 566, 1], [217, 572], [223, 584, 1], [214, 578]], '#17150f', { stroke: INK, sw: 1.4 }); f.stroke([[218, 578], [220, 596], [218, 618]], 6, '#dcdccf', { op: 0.95, taper: 'start' }); for (let i = 0; i < 16; i++) FL(ell([218 + rnd(f, -7, 7), rnd(f, 600, 660)], rnd(f, 1, 2.6), rnd(f, 1, 2), 0, 5), '#e3e3d6', 0.8);
    f.part([[199, 524], [190, 508], [201, 511], [207, 502], [213, 512], [226, 508], [218, 524]], B.CL(f, ln, { cast: false, inkW: 1.5, inkHeavy: 2.6 })); f.line([[198, 523], [208, 526], [220, 523]], 6, INK); f.line([[198, 523], [208, 526], [220, 523]], 3, '#a59a77'); }

  // ================= the lowering rope: a hank hung on the near shoulder, his arm through it
  f.bone('rope');
  { const rc = ['#857a5c', '#948867', '#786e53', '#a09371']; [[0, 0], [7, 4], [-6, 7], [2, 11]].forEach(([dx, dy], i) => { const l = [[318 + dx, 326 + dy * 0.6], [286 + dx * 1.4, 352 + dy], [262 + dx * 1.8, 412 + dy], [276 + dx * 1.2, 464 + dy * 0.8], [310 + dx * 0.6, 482 + dy], [344 + dx, 462 + dy * 0.6], [356 + dx, 412], [346 + dx, 356 + dy * 0.4], [326 + dx, 327 + dy * 0.6]]; W3.rope(f, l, 9.5, { col: rc[i] }); });
    const b = [[300, 470], [304, 488], [309, 502]]; for (let i = 0; i < 4; i++) { const x = 298 + i * 6; W3.rope(f, [[x, 466], [x + 3, 484], [x + 1, 503]], 6.6, { col: rc[i % 3] }); } W3.rope(f, [[316, 498], [330, 520], [322, 548], [330, 566]], 8, { col: rc[1], fray: true }); B.rime(f, [[284, 346], [300, 332], [320, 324]], 7); }

  // ================= what came up on his back
  f.bone('torso');
  { const hump = [[216, 420], [214, 392], [232, 362], [258, 338], [292, 320], [318, 316], [316, 332], [288, 350], [262, 368], [246, 396], [238, 428], [226, 436]]; form(f, hump, { fill: '#3a372b', shadow: '#1c1c17', light: '#645d48', shade: 0.3, maxShade: 9, inkW: 1.7, inkHeavy: 3.6, hatch: false, k: 0.8 }, () => { for (let i = 0; i < 40; i++) { const p = [rnd(f, 212, 320), rnd(f, 316, 436)], r = rnd(f, 2, 6); FL([[p[0] - r, p[1] + 1], [p[0], p[1] - r * 0.7], [p[0] + r, p[1]], [p[0], p[1] + r * 0.7]], ['#1b1b16', '#5d5744', '#2a2820'][i % 3], 0.75); } }); B.rime(f, [[222, 372], [246, 344], [276, 322]], 8); B.mould(f, [238, 402], 13, 18, { k: 0.9 });
    B.caps(f, [[222, 388, -0.95, 0.52, 5, 34], [236, 362, -0.75, 0.72, 6, 50], [252, 350, -0.5, 0.5, -4, 30], [266, 336, -0.35, 0.86, -5, 56], [286, 326, -0.15, 0.56, 4, 36], [304, 322, 0.12, 0.42, 3, 26], [218, 414, -1.2, 0.42, 4, 26]]); }

  // ================= the head
  f.bone('head');
  { const nk = [[342, 356], [346, 322], [372, 296], [408, 318], [412, 344], [398, 366], [366, 372]]; form(f, nk, B.SK(f, sk), () => { FL([[330, 370], [342, 300], [374, 296], [372, 372]], sk.dd, 0.5); for (const l of [[[376, 304], [386, 334], [384, 366]], [[396, 316], [402, 342], [398, 362]]]) f.stroke(l, 4.6, sk.dd, { op: 0.65 }); fo(f, [[356, 318], [370, 342], [372, 366]], 6, sk); }); }
  const HC = [416, 280], HA = 0.42, H = 110, hF = frame(HC, HA, H), h1 = p => hF([p])[0];
  F2.head(f, hF, sk, { gaunt: 1, old: 1, lid: 0.8, eye: '#a9b3ac', pupil: '#2a2e2e', mouth: 'shut', ear: false, browCol: '#8d8e80', browW: 4.4, lip: '#6d6a60', out: { bridge: [0.48, 0.03], tip: [0.53, 0.2], under: [0.48, 0.235], sept: [0.385, 0.225], ulip: [0.34, 0.27], mouth: [0.29, 0.31], llip: [0.34, 0.355], dip: [0.365, 0.4], chin: [0.48, 0.5], chin2: [0.43, 0.6], jaw: [0.22, 0.6], angle: [-0.05, 0.44] },
    under: (L, S) => { S([[0.12, 0.2], [0.24, 0.24], [0.36, 0.3], [0.32, 0.4], [0.18, 0.44], [0.06, 0.34]], sk.dd, 0.6); S([[0.12, -0.0], [0.24, 0.03], [0.32, 0.0], [0.28, 0.06], [0.16, 0.05]], sk.dd, 0.7); L([[0.36, 0.17], [0.27, 0.24], [0.2, 0.36], [0.24, 0.47]], 2.6, INK, 0.7); L([[0.12, 0.1], [0.1, 0.26], [0.14, 0.42]], 2.4, INK, 0.5); for (const x of [0.0, 0.04, 0.08]) L([[0.26 - x * 0.4, 0.27 + x * 0.6], [0.31, 0.3 + x * 0.7], [0.36, 0.3 + x]], 1.4, INK, 0.5); for (let i = 0; i < 100; i++) { const u = f.r(), x = -0.04 + u * 0.44, y = 0.26 + f.r() * 0.3 - (u < 0.4 ? 0.06 : 0); L([[x, y], [x + 0.008, y + 0.024]], 1.3, i % 3 ? '#e2e7df' : '#4a4c46', 0.75); } } });
  // a frozen drop at the nose; the ear
  { const p = h1([0.475, 0.2]); W3.icicle(f, [p[0] - 2, p[1]], 13, 3); const e = [[-0.04, -0.04], [-0.1, -0.07], [-0.16, -0.02], [-0.18, 0.09], [-0.14, 0.2], [-0.08, 0.23], [-0.045, 0.16], [-0.03, 0.06]]; form(f, hF(e), B.SK(f, pal('#8d8f86', { d: '#5a5c5a', dd: '#2c3032', l: '#c2c4b4' }), { inkHeavy: 2.8, cast: false }), () => { f.stroke(hF([[-0.06, 0.02], [-0.12, 0.03], [-0.13, 0.1], [-0.085, 0.16]]), 3, '#3b3c3a', { op: 0.8 }); FL(hF([[-0.2, -0.06], [-0.1, -0.08], [-0.12, 0.04], [-0.2, 0.08]]), '#2f3336', 0.6); }); }
  // the rag: bound round the skull, the folds all pulled to a knot at the nape, two ends hanging
  { const rg = pal('#8c8570', { d: '#58544a', dd: '#2a2925', l: '#c3bba2' }), kn = h1([-0.5, 0.04]);
    for (const [dx, l, w] of [[-10, 58, 11], [4, 44, 10]]) { const t = [add(kn, [-4 + dx * 0.3, 2]), add(kn, [dx - w * 0.5, l * 0.5]), [...add(kn, [dx - w, l * 0.94]), 1], [...add(kn, [dx + 1, l]), 1], add(kn, [dx + w * 0.5, l * 0.5]), add(kn, [6 + dx * 0.3, 2])]; form(f, t, B.CL(f, rg, { inkHeavy: 3 }), () => fo(f, [add(kn, [dx * 0.3, 4]), add(kn, [dx * 0.7, l * 0.5]), add(kn, [dx - 3, l * 0.9])], 5, rg)); }
    const o = [[0.42, -0.2], [0.38, -0.4], [0.22, -0.57], [-0.04, -0.64], [-0.32, -0.56], [-0.51, -0.34], [-0.56, -0.08], [-0.52, 0.08], [-0.42, 0.08], [-0.24, -0.02], [0.02, -0.1], [0.24, -0.15]]; form(f, hF(o), B.CL(f, rg, { inkHeavy: 4, maxShade: 9 }), () => { FL(hF([[-0.66, -0.5], [-0.28, -0.62], [-0.3, -0.3], [-0.26, 0.1], [-0.66, 0.2]]), rg.d, 0.75); FL(hF([[-0.66, -0.3], [-0.46, -0.3], [-0.42, 0.1], [-0.66, 0.1]]), rg.dd, 0.5);
      for (const [l, w] of [[[[0.36, -0.36], [-0.02, -0.36], [-0.46, -0.02]], 8], [[[0.2, -0.54], [-0.14, -0.46], [-0.48, -0.08]], 8], [[[-0.06, -0.62], [-0.3, -0.42], [-0.5, -0.1]], 7], [[[0.38, -0.24], [0.04, -0.22], [-0.44, 0.04]], 7]]) fo(f, hF(l), w, rg); f.stroke(hF([[0.12, -0.5], [0.2, -0.36], [0.16, -0.28]]), 9, '#4a4334', { op: 0.35 }); B.dust(f, hF(o), 50, hF([[-0.4, -0.5], [0, -0.64], [0.3, -0.5]]), { reach: 0.5 }); });
    const b = hF([[0.43, -0.19], [0.24, -0.13], [0.02, -0.08], [-0.24, 0.0], [-0.44, 0.08]]); f.line(b, 10, INK); f.line(b, 6.4, rg.c); f.line(b.map(q => add(q, [0.6, -1.8])), 1.8, rg.l, { op: 0.8 }); form(f, [add(kn, [-10, -5]), add(kn, [0, -11]), add(kn, [11, -5]), add(kn, [11, 7]), add(kn, [0, 11]), add(kn, [-10, 6])], B.CL(f, rg, { inkHeavy: 3 }), () => fo(f, [add(kn, [-6, -7]), add(kn, [0, 0]), add(kn, [6, 8])], 5, rg)); B.rime(f, hF([[-0.44, -0.44], [-0.26, -0.6], [0.0, -0.65], [0.24, -0.56]]), 8);
    for (const [a, l, dx] of [[[-0.42, 0.08], 36, -8], [[-0.36, 0.06], 46, -9], [[-0.29, 0.05], 38, -7], [[-0.24, 0.04], 28, -5]]) { const p = h1(a); F3.lock(f, [p, add(p, [dx * 0.2, l * 0.4]), add(p, [dx, l])], 6.4, { c: '#8a8b7e', d: '#55574f', dd: '#2a2c29', l: '#c6c8b8' }, { inkW: 1.1 }); } }
  // the tunic's neck, standing off it
  f.bone('torso'); { const cl = [[322, 332], [336, 312], [350, 318], [366, 338], [390, 352], [410, 350], [412, 366], [390, 378], [354, 368], [330, 350]]; form(f, cl, B.CL(f, tn, { inkHeavy: 3.6 }), () => { FL([[316, 326], [340, 326], [350, 370], [316, 370]], tn.dd, 0.5); fo(f, [[338, 320], [364, 350], [402, 364]], 8, tn); }); f.line([[340, 318], [366, 344], [404, 355]], 1.4, tn.l, { dash: '3 4', op: 0.8 }); }

  // ================= near arm through the hank: shoulder, a slack sleeve torn off below the elbow, a forearm all cord
  F3.sleeve(f, SN, EN, lerp(EN, WN, 0.24), [74, 68, 60, 62, 58], tn, ['upperarm_n', 'forearm_n'], { full: 0.6, after: ({ pu }) => { B.dust(f, [pu(-0.3, -40), pu(0.4, -40), pu(0.4, 40), pu(-0.3, 40)], 40, [pu(-0.3, 30), pu(-0.3, -30)], { reach: 0.8 }); } });
  f.bone('upperarm_n'); { const p = lp(SN, EN, 0.62, 6); B.hole(f, p[0], p[1], 6.5); }
  const T = B.bare(f, EN, WN, [27, 31, 23, 16], sk, 'forearm_n', tn, { cu: 0.22, in: T => { F3.marbling(f, T.on(0.32, 0.1), 0.1, 26, '#3f4c44', 2); FL(T.band(0.82, 1, 1, -1), '#4d5450', 0.4); } });
  B.blister(f, T.on(0.5, 0.5), 5, sk); B.blister(f, T.on(0.62, 0.2), 3.6, sk);
  f.bone('hand_n'); require('./kit_fist').aside(f, () => require('./kit_fist').grasp(f, WN, CN, sa, 49, { h: '#ecedde', l: sk.l, b: sk.c, s: sk.d, d: sk.dd }, { side: 'l', el: EN, wr: 0.31, name: 'digger n' }), () => require('./kit_poseA').clasp(f, CN, sa + Math.PI, WN, 54, 8, sk, { wrist: 17 }));
  // the ground heaved up round the blade stays where it is when the spade comes out
  f.bone('root'); clodsAt(f, [[438, 784, 15], [516, 786, 17], [462, 790, 14], [494, 791, 15], [418, 790, 10], [540, 790, 10], [478, 794, 12]]);
  return W3.tidy(f);
}
module.exports = { build, heroes: [{ key: 'gravedigger', name: 'Gravedigger', tier: 'human', w: 600, h: 820, flip: true, build }] };
