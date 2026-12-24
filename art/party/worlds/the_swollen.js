// World IX, the Swollen, redrawn (2026-12-23). "The plague sores kept growing in the cold. They are waiting for the thaw." A palace
// laundress, stout, lurching: one gland under the near arm has grown past the size of her head and frozen hard, and she carries it
// in her own near hand, the arm bowed out round it. The far fist still drags the beetle she beat the sheets with. A wet sheet froze over the far
// shoulder the day she put it there. Built facing right, chest turned to us: near = her right, at the back. Weight on the far leg, hips
// swung over it, shoulders leaning back against the pull. Layers: far arm and beetle, legs, shift, apron, sheet, bubo, head, near arm.
'use strict';
const B = require('./kit_barrow2');
const { C, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;
function swollen() { const f = B.fig(944, { groundY: GY, grimeY: 99999, inkW: 1.7, inkHeavy: 3.5 }); draw(f); return f; }
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op }), fo = (l, w, c, o) => G.V2.fold(f, l, w, c, o);
  const sk = pal('#a3aa93', { d: '#636f60', dd: '#333c3a', l: '#d8ddc4' }), skF = pal('#7f8875', { d: '#4b564e', dd: '#282f2f', l: '#abb299' }), sh = C.linen, ap = pal('#7b6a50', { d: '#4a4034', dd: '#25211e', l: '#ad9a77' }), W = C.wood, kr = pal('#7d4f42', { d: '#472f2b', dd: '#221a1a', l: '#b07d68' });
  const PV = [296, 476], TO = [299, 448], N = [344, 292], SN = [270, 322], EN = [154, 392], WN = [172, 474], SF = [374, 330], EF = [432, 424], WF = [446, 516], CF = [452, 534];
  const HN = [262, 484], KN = [222, 610], AN = [204, 728], HF = [326, 484], KF = [352, 610], AF = [350, 728];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('beetle', CF, 'hand_f').joint('skirt', TO, 'pelvis').joint('apron', [320, 448], 'pelvis').joint('sheet', [372, 300], 'torso').joint('bubo', [262, 330], 'torso').joint('cloth', [326, 236], 'head');
  f.bone('root'); B.soil(f, [310, GY - 3], 190, 10); f.stroke([[566, 792], [520, 795], [440, 793], [390, 796]], 4, '#1a1f20', { op: 0.6 }); f.stroke([[560, 790], [500, 792], [430, 790]], 2, '#c3d0d0', { op: 0.7 });

  // ---- far arm, a washerwoman's forearm, and the beetle
  F3.limb2(f, SF, EF, WF, [72, 66, 44, 54, 31], skF, ['upperarm_f', 'forearm_f'], { after: ({ pv }) => { for (const [t, k] of [[0.3, 8], [0.5, -6], [0.62, 6]]) { const p = pv(t, k); f.flat([add(p, [-5, 0]), add(p, [0, -4]), add(p, [6, 1]), add(p, [0, 4])], '#6a332e', { stroke: '#2a1715', sw: 1 }); } } });
  f.bone('beetle'); { const a = 1.17, F = frame(CF, a, 1); B.form(f, F([[-44, -8], [-40, -11], [60, -9], [76, -26], [100, -34], [254, -37, 1], [268, -30], [270, 28], [256, 38, 1], [100, 35], [76, 26], [60, 9], [-40, 11], [-46, 4]]), { fill: '#96805f', shadow: W.d, light: '#cbb48a', shade: 0.24, maxShade: 9, inkW: 1.8, inkHeavy: 3.8, hatch: false }, () => { FL(F([[70, 6], [270, 4], [270, 50], [70, 50]]), W.d, 0.75); FL(F([[84, -26], [250, -30], [254, -14], [90, -10]]), '#cbb48a', 0.5); B.grain(f, F([[60, 0]])[0], F([[266, 0]])[0], 62, W, 34, 2); for (let i = 0; i < 5; i++) { const x = 104 + i * 27; f.stroke(F([[x, -36], [x + 4, 0], [x, 36]]), 4.4, INK, { op: 0.8 }); f.line(F([[x + 4, -32], [x + 7, 0], [x + 4, 30]]), 1.6, '#cbb48a', { op: 0.6 }); } FL(F([[236, -44], [262, -40], [276, 10], [262, 44], [240, 40], [250, 0]]), '#3f3a34', 0.55); });
    f.line(F([[214, -36], [208, -10], [220, 10], [212, 34]]), 2.6, INK); B.rime(f, F([[120, -36], [190, -37], [256, -36]]), 7); }
  f.bone('hand_f'); F2.grip(f, CF, 1.17 + Math.PI, WF, 34, B.SK(f, skF), { wrist: 14, nail: '#565f4a' });

  // ---- legs: bare, thick at the ankle, in pattens: wooden soles on iron rings
  const leg = (n, H, K_, An, p, w, y) => { const T = F2.tube([H, K_, An], w, { curve: true, bp: [[1, 0.35, 0.16, 0.25]], bq: [[1, 0.3, 0.12, 0.25]] }); split(f, () => B.form(f, T.poly, B.SK(f, p), () => { F2.shadeForm(f, T, T.normal(1)[0] > 0 ? 1 : -1, p, { edge: 0.2 }); F3.marbling(f, T.at(1.8, 0.1), -1.5, 34, '#3f4a4a', 2); F3.marbling(f, T.at(1.6, -0.3), -1.3, 26, '#3f4a4a', 1.8); }), [['thigh_' + n, side(K_, [0, -1], 40)], ['shin_' + n, side(K_, [0, 1], 40)]]);
    f.bone('foot_' + n); const F = q => q.map(([a, b, c]) => [An[0] + a, y + b, c]); f.line(F([[-18, -4], [6, -1], [30, -4], [20, -10], [-8, -10], [-18, -4]]), 6, INK); f.line(F([[-18, -4], [6, -1], [30, -4], [20, -10], [-8, -10], [-18, -4]]), 3, '#7a7d7a'); for (const x of [-6, 22]) { f.line(F([[x, -4], [x, -18]]), 6, INK); f.line(F([[x, -4], [x, -18]]), 3, '#7a7d7a'); }
    B.form(f, F([[-24, -56], [18, -60], [30, -46], [58, -38], [72, -28], [70, -20], [-28, -20], [-32, -36]]), B.SK(f, p, { maxShade: 8 }), () => { FL(F([[-36, -56], [-8, -56], [-4, -34], [20, -18], [-36, -14]]), p.d, 0.75); for (const x of [46, 55, 63]) f.stroke(F([[x, -40], [x + 3, -31], [x, -22]]), 2.4, INK, { op: 0.8 }); });
    B.form(f, F([[-34, -24], [74, -26, 1], [84, -20], [78, -12], [-34, -10, 1]]), { fill: W.c, shadow: W.d, light: W.l, shade: 0.4, maxShade: 6, inkW: 1.6, inkHeavy: 3, hatch: false }, () => B.grain(f, F([[-30, -17]])[0], F([[80, -18]])[0], 12, W, 9, 1.5)); B.form(f, F([[16, -58], [42, -52], [46, -24], [18, -23], [12, -40]]), B.LE(f, C.umber), () => FL(F([[10, -40], [30, -38], [30, -20], [10, -20]]), C.umber.d, 0.7)); };
  leg('f', HF, KF, AF, skF, [86, 74, 48], GY - 3); leg('n', HN, KN, AN, sk, [90, 76, 50], GY);

  // ---- the shift: one body of linen over the bulk of her, wet and frozen
  const hem = B.rags(f, [[420, 676], [360, 690], [290, 688], [220, 694], [164, 678]], 17, [0, 1], 11);
  const g = [[318, 288], [276, 290], [246, 308], [232, 346], [222, 400], [208, 452], [196, 520], [180, 600], [164, 674], ...hem.slice().reverse(), [424, 610], [424, 540], [416, 470], [418, 420], [412, 370], [396, 322], [366, 294]];
  split(f, () => B.form(f, g, B.CL(f, sh, { maxShade: 14 }), () => {
    FL([[150, 700], [170, 600], [210, 470], [236, 320], [270, 300], [276, 380], [256, 480], [240, 600], [236, 710]], sh.d, 0.75); FL([[150, 700], [176, 590], [206, 480], [220, 500], [206, 610], [196, 710]], sh.dd, 0.5);
    fo([[280, 330], [300, 390], [350, 410]], 11, sh); fo([[272, 356], [290, 420], [336, 440]], 11, sh); fo([[248, 420], [240, 500], [226, 620]], 12, sh, { open: 1 }); fo([[276, 460], [276, 560], [266, 690]], 13, sh, { open: 1 }); fo([[214, 520], [200, 600], [186, 680]], 10, sh, { open: 1 }); fo([[404, 480], [410, 570], [406, 680]], 11, sh, { open: 1 }); fo([[374, 640], [380, 690]], 8, sh); FL([[150, 640], [300, 654], [430, 636], [430, 720], [150, 720]], '#4c5648', 0.4);
    FL([[222, 420], [420, 420], [420, 446], [218, 452]], '#1a1f20', 0.3); B.dust(f, [[160, 560], [430, 560], [430, 710], [160, 710]], 160, [[160, 690], [430, 684]], { reach: 0.8 }); }), [['torso', side([310, 446], [0, -1], 150)], ['skirt', side([310, 446], [0, 1], 150)]]);
  f.bone('skirt'); B.ice(f, [[190, 690, 22, 4], [236, 704, 28, 5], [300, 698, 18, 4], [384, 696, 26, 5], [412, 684, 18, 4]]); B.mould(f, [190, 640], 20, 11); B.mould(f, [262, 676], 14, 7);

  // ---- the apron: sacking, frozen suds down it, a peg bag
  f.bone('apron');
  { const h2 = B.rags(f, [[414, 630], [350, 646], [286, 640]], 11, [0, 1], 10), a = [[286, 444], [350, 458], [416, 446], [424, 520], [424, 580], ...h2, [274, 600], [272, 520]]; B.form(f, a, B.CL(f, ap, { tex: 'weave' + f.o.seed, texOp: 0.6, maxShade: 9 }), () => { FL([[260, 440], [300, 450], [306, 540], [300, 660], [260, 660]], ap.d, 0.75); fo([[330, 462], [326, 550], [320, 640]], 11, ap, { open: 1 }); fo([[384, 456], [394, 540], [388, 640]], 11, ap, { open: 1 }); fo([[300, 460], [296, 540], [290, 630]], 9, ap, { open: 1 });
      // suds, frozen where they ran
      for (const [x, y, n] of [[356, 512, 26], [398, 566, 18], [330, 590, 16]]) for (let i = 0; i < n; i++) { const p = [x + rnd(f, -24, 24), y + rnd(f, -13, 15)], r = rnd(f, 2.2, 6); f.flat(ell(p, r, r * 0.84, 0, 9), i % 3 ? '#c6cfc8' : '#93a4a4', { stroke: '#46524f', sw: 0.9 }); f.flat(ell(add(p, [r * 0.3, -r * 0.3]), r * 0.3, r * 0.22, 0.5, 6), '#f4f7f0', { op: 0.95 }); } });
    const b = [[282, 484], [322, 480], [328, 520], [320, 548], [290, 550], [278, 520]]; for (let i = 0; i < 5; i++) { const x = 288 + i * 7.5, l = [26, 34, 22, 30, 20][i], q = frame([x, 490], -0.12 + i * 0.06, 1); f.flat(q([[-3, 0], [-3.6, -l], [0, -l - 4], [3.6, -l], [3, 0]]), i % 2 ? '#b59d72' : '#8f7a58', { stroke: INK, sw: 1.3 }); f.line(q([[0, -l * 0.62], [0, 0]]), 1.6, INK); } B.form(f, b, B.CL(f, C.linenD, { inkHeavy: 3 }), () => { FL([[270, 480], [296, 480], [296, 560], [270, 560]], C.linenD.d, 0.7); fo([[310, 486], [304, 520], [306, 546]], 7, C.linenD); }); f.stitches([[284, 490], [321, 487]], '#e0d8bd', 1.2);
    const l = [[222, 442], [280, 454], [350, 460], [418, 446]]; f.line(l, 11, INK); f.line(l, 7, ap.c); f.line(l.map(q => add(q, [0, -2])), 1.6, ap.l, { op: 0.8 }); }

  // ---- the sheet: over the far shoulder, frozen into the shape of the shoulder
  f.bone('sheet');
  { const lo = B.rags(f, [[438, 512], [410, 524], [372, 514]], 8, [0, 1], 9), s = [[330, 306], [352, 288], [386, 284], [412, 302], [428, 346], [434, 420], ...lo, [368, 440], [358, 370]], P = pal('#b9bcae', { d: '#74807f', dd: '#3e484b', l: '#e9ece0' }); B.form(f, s, B.CL(f, P, { maxShade: 9, inkHeavy: 3.8 }), () => { FL([[320, 300], [356, 300], [376, 380], [384, 530], [350, 530], [350, 380]], P.d, 0.7); fo([[372, 290], [390, 380], [394, 510]], 12, P, { open: 1 }); fo([[400, 296], [416, 390], [420, 508]], 11, P, { open: 1 }); fo([[350, 296], [366, 350], [374, 420]], 9, P); B.dust(f, s, 60, [[370, 520], [440, 510]], { reach: 1 }); for (const y of [340, 430]) f.line([[356, y + 6], [392, y + 10], [432, y]], 1.3, P.dd, { op: 0.6 }); }); B.rime(f, [[344, 292], [364, 284], [386, 283], [400, 292]], 6); B.ice(f, [[384, 520, 34, 5], [402, 526, 22, 4], [424, 520, 40, 6]]); }

  // ---- the great bubo in the armpit: the linen has split to let it out
  f.bone('bubo'); B.bubo(f, [216, 412], 68, 62, 0.2, sk, { c: '#8f9a72', veins: 7, ra: -1.0, inkHeavy: 4 }); B.rime(f, [[158, 388], [176, 362], [206, 350]], 8); B.ice(f, [[196, 472, 26, 5], [230, 474, 34, 6], [250, 464, 18, 4]]); B.bubo(f, [262, 456], 22, 19, 0, sk, { c: '#8f9a72', veins: 3, sores: false });

  { for (const [a, b] of [[[262, 352], [236, 372]], [[270, 372], [250, 392]], [[274, 394], [262, 410]]]) { f.line([a, lerp(a, b, 0.5), b], 3.4, INK); f.line([a, lerp(a, b, 0.5), b], 1.7, '#d3cdb4'); } }
  // ---- the head: round and sagging, the neck blown out on one side
  f.bone('head');
  { const HA = 0.08, HC = [362, 236], H = 102, hF = frame(HC, HA, H), h = p => hF([p])[0];
    B.form(f, [[300, 296], [312, 262], [350, 256], [386, 280], [388, 304], [350, 318], [314, 312]], B.SK(f, sk), () => FL([[296, 300], [320, 280], [390, 284], [390, 320], [300, 320]], sk.dd, 0.6));
    F2.head(f, hF, sk, { gaunt: 0, old: 0.7, lid: 0.55, eye: '#dfe8e2', pupil: '#9fb0b0', mouth: 'slack', gape: 0.07, brow: 'grief', ear: false, browCol: '#6c6b58', browW: 3, lip: '#7a6f6a', out: { fore: [0.3, -0.42], brow: [0.39, -0.12], nas: [0.35, -0.03], bridge: [0.41, 0.04], tip: [0.5, 0.11], under: [0.48, 0.175], sept: [0.4, 0.19], ulip: [0.42, 0.24], mouth: [0.385, 0.275], llip: [0.415, 0.32], dip: [0.38, 0.36], chin: [0.41, 0.42], chin2: [0.37, 0.52], jaw: [0.26, 0.62], angle: [0.02, 0.62], angle2: [-0.16, 0.5] } });
    clip(f, hF([[0.3, -0.42], [0.39, -0.12], [0.5, 0.12], [0.42, 0.42], [0.26, 0.62], [0.02, 0.62], [-0.2, 0.4], [-0.2, -0.3]]), () => { f.stroke(hF([[0.1, 0.44], [0.24, 0.5], [0.4, 0.46]]), 4, sk.dd, { op: 0.75 }); f.stroke(hF([[0.17, 0.12], [0.12, 0.24], [0.16, 0.36]]), 3.4, sk.dd, { op: 0.7 }); FL(hF([[0.04, 0.1], [0.2, 0.08], [0.26, 0.16], [0.2, 0.24], [0.06, 0.22]]), sk.l, 0.5); FL(hF([[0.24, 0.0], [0.34, -0.01], [0.32, 0.05], [0.24, 0.05]]), '#5c5a66', 0.5); }); B.mould(f, h([0.42, 0.35]), 7, 4, { k: 0.62, n: 6 }); B.mould(f, h([0.3, 0.29]), 4, 4, { k: 0.55, n: 4 });
    B.bubo(f, h([-0.02, 0.58]), 26, 23, 0.3, sk, { c: '#97a07c', veins: 5, ra: 2.8 });
    // the kerchief, knotted at the nape
    f.bone('cloth'); const o = hF([[0.36, -0.3], [0.32, -0.46], [0.16, -0.58], [-0.08, -0.62], [-0.32, -0.54], [-0.5, -0.34], [-0.55, -0.06], [-0.46, 0.2], [-0.28, 0.4], [-0.16, 0.42], [-0.12, 0.2], [-0.06, 0.02], [0.02, -0.14], [0.18, -0.26]]);
    for (const l of [[[-0.44, 0.2], [-0.62, 0.36], [-0.66, 0.6]], [[-0.4, 0.22], [-0.48, 0.44], [-0.44, 0.66]]]) { const T = F2.tube(hF(l), [16, 20, 12], { curve: true }); B.form(f, T.poly, B.CL(f, kr, { maxShade: 4 }), () => fo(T.run(0.1, 1.9, 0), 6, kr)); }
    B.form(f, o, B.CL(f, kr, { maxShade: 10, inkHeavy: 3.8 }), () => { FL(hF([[-0.6, -0.4], [-0.3, -0.5], [-0.26, -0.1], [-0.2, 0.44], [-0.6, 0.4]]), kr.d, 0.75); FL(hF([[0.0, -0.56], [0.2, -0.52], [0.28, -0.38], [0.1, -0.34], [-0.06, -0.4]]), kr.l, 0.45); for (const l of [[[0.26, -0.44], [-0.06, -0.38], [-0.38, 0.1]], [[0.1, -0.58], [-0.22, -0.4], [-0.44, 0.06]], [[0.14, -0.28], [-0.1, -0.12], [-0.34, 0.2]], [[-0.02, -0.04], [-0.2, 0.14], [-0.34, 0.24]]]) fo(hF(l), 9, kr); });
    B.form(f, ell(h([-0.45, 0.17]), 11, 9, 0.4, 9), B.CL(f, kr)); f.stroke(hF([[0.37, -0.3], [0.18, -0.25], [0.02, -0.13], [-0.06, 0.02], [-0.12, 0.2]]), 4, INK); B.rime(f, hF([[-0.42, -0.42], [-0.2, -0.6], [0.06, -0.62], [0.26, -0.5]]), 7);
    for (const l of [[[0.2, -0.26], [0.24, -0.16], [0.2, -0.06]], [[0.06, -0.16], [0.06, 0.0], [0.0, 0.12]]]) { f.stroke(hF(l), 6, INK); f.stroke(hF(l), 3.4, '#8c8a76'); } }

  // ---- the near arm: bowed out round the thing, the hand under it, bearing the weight
  F3.limb2(f, SN, EN, WN, [88, 78, 52, 58, 33], sk, ['upperarm_n', 'forearm_n'], { after: ({ pu, pv }) => { F3.marbling(f, pu(0.4, -26), 2.6, 42, '#2c3533', 2.6); F3.marbling(f, pu(0.7, -20), 2.9, 40, '#2c3533', 2.4); F3.marbling(f, pv(0.2, -10), 2.7, 36, '#2c3533', 2); FL([pu(0.1, -20), pu(0.6, -16), pu(0.9, -30), pu(0.1, -60)], '#6d7a4e', 0.45); } });
  { const sh5 = ['#dcd6be', '#c2bca4', '#a8a28c', '#6a675b', '#34352f'], KF = require('./kit_fleet2'); require('./kit_poseA').setIn(f, [262, 332], EN, lerp(EN, WN, 0.42), [44, 40, 36, 32, 29], sh5, ['upperarm_n', 'forearm_n'], { neck: [274, 325], nr: 38, slack: 0.2, step: 3, pen: 1.2, tex: ['weave', 0.4], lap: 24, after: ({ a }) => FL([a(0.6, -1), a(1.0, -1), a(1.05, 1), a(0.7, 1)], '#6d7a4e', 0.3) }); f.bone('forearm_n'); KF.cuff(f, lerp(EN, WN, 0.42), E.norm(sub(WN, EN)), 32, 17, sh5, { tex: ['weave', 0.3], pen: 1.1, step: 2.6 });
    // the wrist bends and carries the hand: one form
    const s5 = [sk.l, E.mix(sk.l, sk.c, 0.5), sk.c, sk.d, sk.dd]; f.bone('hand_n'); KF.solid(f, [KF.cap([[162, 446], [170, 472], [196, 484], [226, 486]], [18, 19, 21, 22], 1), KF.ridge([[158, 452], [168, 478], [198, 494]], [5, 6, 5], 0.8)], s5, { step: 2.6, pen: 1.1, soft: 6, open: p => p[1] < 454 || p[0] > 206 }); }
  f.bone('hand_n'); { const a = 0.12; f.flat([[176, 462], [214, 474], [262, 470], [258, 482], [206, 490], [170, 484]], '#141a18', { op: 0.5 }); F3.hand(f, WN, a, 98, sk, { view: 'back', fl: 1, spread: 0.2, curls: [0.3, 0.34, 0.38, 0.46], cdir: -1, fat: 1.12, sq: 0.95, thumb: [-0.7, 0.3], nailC: '#59624c' }); for (const [u, v] of [[0.42, -0.12], [0.44, 0], [0.4, 0.12]]) { const p = add(WN, rot([u * 98, v * 98], a)); f.flat([add(p, [-4, 0]), add(p, [0, -3]), add(p, [5, 0]), add(p, [0, 3])], '#7d4a42', { stroke: '#3a2320', sw: 0.8 }); } }
}
module.exports = { swollen, heroes: [{ key: 'the_swollen', name: 'The Swollen', tier: 'human', w: 600, h: 820, flip: true, build: swollen }] };
