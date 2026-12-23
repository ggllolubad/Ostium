// World IX, the Rot Witch, redrawn (2026-12-23). "She keeps the barrow's dead from rotting, and their plague from dying." The court's
// embalmer, bent nearly double over a turned bowl of grey salts that smokes with cold. The far hand carries the bowl from below; the near
// one, dyed green to the wrist by forty years of other people, lets a pinch fall. She wears what she wraps the dead in: grave linen for a
// hood and shawl, wound to the elbows, over a mouldering gown and a tanner's apron. A bone needle, threaded, is parked in the shawl.
// Built facing right, seen on her right side: near arm = her right, from a shoulder set on the round of the back. Weight even on both
// feet. Layers: far arm, feet, gown (torso and skirt in one), apron, belt and its tools, neck, head, hood, shawl, near arm, bowl.
'use strict';
const B = require('./kit_barrow2');
const { C, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 1370;

function rotWitch() { const f = B.fig(902, { groundY: GY, grimeY: 99999, inkW: 2.1, inkHeavy: 4.4 }, 1.25); G.heavy(f, 1.25, () => draw(f)); return f; }
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op }), fo = (l, w, c, o) => G.V2.fold(f, l, w, c, o);
  const gown = pal('#4d4c44', { d: '#2c2d2b', dd: '#161819', l: '#7e7b6c' }), lin = C.linen, hood = pal('#99927c', { d: '#5c594d', dd: '#2e2e2b', l: '#d3ccb4' }), apr = pal('#5e4631', { d: '#35281f', dd: '#1a1412', l: '#94744f' });
  const green = pal('#6c8258', { d: '#3c4c38', dd: '#1c2620', l: '#a9bb84' }), greenF = pal('#52654a', { d: '#2f3d30', dd: '#172019', l: '#82956a' }), sk = pal('#aeb0a0', { d: '#6b736c', dd: '#363e40', l: '#e2e3d2' });
  const N = [764, 560], PV = [480, 840], TO = [500, 770], SN = [640, 590], EN = [700, 784], WN = [846, 752], SF = [716, 610], EF = [752, 836], WF = [862, 974], BC = [936, 880];
  const HN = [430, 830], KN = [452, 1110], AN = [420, 1310], HF = [540, 850], KF = [580, 1100], AF = [580, 1310];
  f.joint('pelvis', PV).joint('torso', TO, 'pelvis').joint('head', N, 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('bowl', WF, 'hand_f').joint('skirt', [512, 736], 'pelvis').joint('hood', [800, 580], 'head').joint('apron', [600, 770], 'torso').joint('herbs', [454, 740], 'pelvis');
  f.bone('root'); B.soil(f, [500, GY - 4], 250, 15);

  // ---- feet: bound in linen, soaked and frozen, side by side under the hem
  const foot = (s, x, y, P) => { f.bone('foot_' + s); const F = q => q.map(([a, b, c]) => [x + a, y + b, c]), sh = F([[-44, -96], [32, -98], [40, -52], [84, -34], [124, -18], [132, 0], [-48, 0], [-54, -30]]); B.form(f, sh, B.CL(f, P, { maxShade: 12 }), () => { FL(F([[-60, -100], [-16, -100], [-10, -40], [30, -14], [130, -6], [130, 10], [-60, 10]]), P.d, 0.7); for (let i = 0; i < 6; i++) { const u = i / 5, a = [-50 + u * 122, -4 - u * 6], b = [28 + u * 84, -78 + u * 56]; f.line(F([a, add(lerp(a, b, 0.5), [6, 5]), b]), 2.2, INK, { op: 0.75 }); f.line(F([add(a, [4, -3]), add(lerp(a, b, 0.5), [10, 2]), add(b, [4, 0])]), 2.4, P.l, { op: 0.5 }); } }); B.rime(f, F([[34, -52], [84, -32], [124, -16]]), 8); };
  foot('f', 580, GY - 8, C.linenD); foot('n', 424, GY, C.linen);

  // ---- the far arm: down from the breast, under the bowl
  F3.sleeve(f, SF, EF, WF, [74, 66, 54, 52, 38], C.linenD, ['upperarm_f', 'forearm_f'], { full: 0.35 }); f.bone('forearm_f'); G.windings(f, lp(EF, WF, 0.08), lp(EF, WF, 0.96), 54, 42, 6, C.linenD);

  // ---- the gown: one body from the nape over the hump to the hem
  const hem = B.rags(f, [[694, 1282], [610, 1302], [520, 1294], [420, 1304], [318, 1286]], 30, [0.05, 1], 17);
  const g = [[770, 548], [716, 514], [646, 500], [576, 516], [508, 566], [452, 644], [412, 730], [390, 810], [366, 900], [350, 1020], [332, 1180], ...hem.slice().reverse(), [690, 1180], [676, 1040], [662, 930], [664, 850], [690, 780], [728, 716], [770, 660], [792, 610]];
  split(f, () => { B.form(f, g, B.CL(f, gown, { maxShade: 16, inkHeavy: 4 }), () => {
    // the hump turned to the light; the belly and the back of the skirt away from it
    FL([[330, 1400], [330, 1000], [390, 760], [470, 610], [560, 520], [560, 590], [500, 700], [462, 830], [450, 1000], [440, 1400]], gown.d, 0.75); FL([[330, 1400], [330, 1040], [380, 860], [420, 760], [424, 900], [400, 1100], [396, 1400]], gown.dd, 0.55);
    FL([[600, 520], [680, 512], [740, 540], [740, 590], [660, 600], [590, 620], [540, 660], [556, 570]], gown.l, 0.4); FL([[700, 720], [660, 800], [640, 900], [650, 1000], [720, 1000], [800, 700]], gown.dd, 0.5);
    fo([[640, 640], [560, 700], [520, 770]], 15, gown); fo([[700, 690], [620, 730], [560, 780]], 14, gown); fo([[560, 560], [490, 660], [450, 760]], 13, gown); fo([[600, 610], [540, 640], [480, 720]], 10, gown);
    // from the belt the wool falls plumb, breaking over the near knee
    for (const [l, w] of [[[[420, 800], [410, 960], [392, 1140], [372, 1330]], 17], [[[470, 810], [476, 980], [462, 1160], [446, 1340]], 20], [[[520, 812], [540, 960], [528, 1120], [520, 1340]], 18], [[[566, 830], [596, 990], [600, 1160], [592, 1340]], 18], [[[616, 850], [640, 1020], [652, 1180], [664, 1330]], 15], [[[390, 880], [372, 1040], [356, 1220]], 12]]) fo(l, w, gown, { open: 1, grow: 0.8 });
    FL([[300, 1270], [480, 1290], [700, 1262], [720, 1400], [300, 1400]], '#141816', 0.5); FL([[600, 836], [660, 850], [664, 900], [560, 884], [420, 850], [410, 818], [500, 830]], '#101314', 0.55);
    B.dust(f, [[300, 1080], [710, 1080], [710, 1360], [300, 1360]], 420, [[310, 1330], [710, 1320]], { reach: 0.75, k: 1.3 }); });
    B.mould(f, [396, 1260], 36, 20, { k: 1.3 }); B.mould(f, [352, 1100], 14, 26, { k: 1.2 }); B.mould(f, [620, 1290], 26, 14, { k: 1.2 }); B.mould(f, [470, 1180], 16, 12, { k: 1.1 });
    const p = [[500, 1080], [566, 1070], [574, 1140], [504, 1150]].map(q => [...q, 1]); B.form(f, p, B.CL(f, C.linenD, { cast: false, inkW: 1.4, inkHeavy: 2.2 }), () => FL([[490, 1110], [580, 1104], [580, 1160], [490, 1160]], C.linenD.d, 0.6)); for (let i = 0; i < 4; i++) for (const t of [0.15, 0.4, 0.65, 0.9]) { const m = lerp(p[i], p[(i + 1) % 4], t), z = mul(norm(sub(m, [536, 1110])), 6); f.line([sub(m, z), add(m, z)], 1.8, '#cfc8ab'); }
  }, [['torso', side([530, 800], [0.2, -1], 90)], ['skirt', side([530, 800], [-0.2, 1], 220)]]);
  f.bone('skirt'); B.ice(f, [[350, 1302, 30, 6], [412, 1320, 20, 5], [500, 1312, 34, 6], [548, 1314, 18, 4], [634, 1306, 30, 6], [676, 1296, 18, 4]].map(([x, y, l, w]) => [x, y, Math.min(l, GY - y - 2), w]));

  // ---- the apron: a tanner's hide, stiff, salted white along its folds
  f.bone('apron');
  { const a = [[760, 640], [782, 664], [742, 726], [706, 796], [690, 862], [700, 960], [718, 1080], [724, 1180, 1], [690, 1206], [650, 1196], [612, 1212, 1], [604, 1090], [606, 960], [600, 850], [630, 760], [690, 690]];
    B.form(f, a, B.LE(f, apr, { maxShade: 14 }), () => { FL([[590, 860], [640, 860], [646, 1000], [660, 1220], [590, 1220]], apr.d, 0.7); FL([[690, 880], [704, 980], [716, 1100], [720, 1180], [700, 1180], [690, 1040], [676, 900]], apr.l, 0.5); FL([[600, 820], [710, 800], [700, 866], [600, 880]], apr.dd, 0.55); fo([[650, 860], [660, 980], [656, 1190]], 14, apr, { open: 1 }); fo([[740, 670], [690, 750], [660, 830]], 10, apr); 
      for (const l of [[[676, 900], [684, 1000], [680, 1090]], [[634, 900], [630, 1010], [638, 1120]], [[700, 1010], [706, 1080], [704, 1150]]]) f.stroke(l, 5, '#c9cdbc', { op: 0.5 }); for (let i = 0; i < 40; i++) { const p = [rnd(f, 610, 716), rnd(f, 860, 1200)]; FL(ell(p, rnd(f, 1.5, 4), rnd(f, 1.5, 3.4), 0, 6), i % 3 ? '#d5d8c8' : '#4a5a3c', 0.7); }
      FL([[640, 940], [676, 930], [690, 960], [672, 1010], [650, 1000]], '#3c4a34', 0.55); }); f.stitches([[776, 668], [738, 730], [700, 800], [683, 862], [692, 960], [710, 1080]], '#b89a70', 1.4); }
  // ---- the belt and the trade: a roll of linen, shears, a stoppered pot of the green, herbs hung to dry
  f.bone('torso'); F2.rope(f, [[408, 776], [470, 806], [560, 830], [640, 836], [700, 812]], 13, '#8a7f5e');
  { const q = [560, 836]; B.form(f, ell(add(q, [0, 40]), 34, 40, 0.1, 14), B.CL(f, lin), () => { FL([[520, 860], [560, 870], [600, 880], [600, 930], [520, 930]], lin.d, 0.6); const S = Array.from({ length: 22 }, (_, i) => { const a = i * 0.62, r = 3 + i * 1.5; return [q[0] + Math.cos(a) * r, q[1] + 40 + Math.sin(a) * r * 1.12]; }); f.line(S, 2, INK, { op: 0.8 }); }); f.part([[582, 862], [598, 866], [604, 940], [596, 974, 1], [588, 950], [580, 964, 1]], B.CL(f, lin, { maxShade: 4 })); f.line([add(q, [-6, -6]), add(q, [0, 6])], 5, '#8a7f5e'); }
  { const q = [624, 846], F = frame(q, 0.06, 1); f.line(F([[0, -10], [0, 26]]), 4, C.umber.d); B.form(f, F([[-22, 34], [22, 34], [28, 60], [24, 100], [0, 106], [-24, 100], [-28, 60]]), { fill: '#6e6a58', shadow: '#36382f', light: '#b1ab8f', shade: 0.4, maxShade: 14, inkW: 1.8, inkHeavy: 3.4, hatch: false }, () => { FL(F([[-30, 60], [-6, 58], [-4, 110], [-30, 110]]), '#2f332c', 0.6); for (const x of [-14, 2, 15]) f.stroke(F([[x, 30], [x + 2, 54], [x, 76 + x]]), 7, '#7f9a5c', { op: 0.95 }); FL(F([[10, 50], [18, 52], [17, 80], [11, 78]]), '#e4e0c4', 0.5); }); f.part(F([[-15, 16], [15, 16], [18, 36], [-18, 36]]), { fill: '#8d7658', shadow: '#46392a', light: '#bba27a', shade: 0.4, inkW: 1.6, inkHeavy: 2.8, hatch: false }); }
  { const q = [512, 826], F = frame(q, -0.06, 1), S = C.steel; for (const m of [1, -1]) { const r = F(ell([m * 13, 14], 12, 14, 0, 12)); f.line([...r, r[0]], 7, INK); f.line([...r, r[0]], 3.6, S.c); f.flat(F([[m * 6, 28, 1], [-m * 7, 60], [-m * 10, 122, 1], [m * 2, 70], [m * 14, 32]]), S.c, { stroke: INK, sw: 1.8 }); f.line(F([[m * 4, 40], [-m * 5, 66], [-m * 8, 108]]), 1.8, S.h, { op: 0.8 }); } f.flat(F(ell([0, 50], 4, 4, 0, 8)), S.dd); for (const y of [80, 96]) FL(F([[-9, y], [4, y - 4], [6, y + 8], [-6, y + 10]]), '#7a4a34', 0.75); }
  f.bone('herbs'); for (const [x, y, l, k] of [[418, 786, 150, 1], [458, 800, 180, 0], [396, 772, 118, 2]]) { const T = [x, y]; f.line([T, [x, y + 26]], 4, '#8a7f5e'); for (let i = -4; i <= 4; i++) { const e = [x + i * (6 + k), y + l * rnd(f, 0.72, 1)], m = [x + i * 3.4, y + l * 0.5]; f.line([[x + i * 1.4, y + 20], m, e], 4.2, INK); f.line([[x + i * 1.4, y + 20], m, e], 2, ['#76805a', '#8e8458', '#6d6a4c'][k]); for (const t of [0.3, 0.6, 0.95]) { const p = lerp(m, e, t), s = i % 2 ? 1 : -1; f.flat(frame(p, 1.4 + s * 0.6, 1)([[0, 0], [7, -4], [16, 0, 1], [7, 4]]), k === 1 ? '#a39a63' : ['#5f6f4a', '', '#8b7f57'][k], { stroke: INK, sw: 1 }); } } f.part([[x - 12, y + 18], [x + 12, y + 18], [x + 10, y + 34], [x - 10, y + 34]], B.CL(f, lin, { inkW: 1.3, inkHeavy: 2.2, maxShade: 3 })); }

  // ---- the neck, and the face hung over the salts
  f.bone('head');
  const HA = 0.62, HC = [866, 626], H = 178, hF = frame(HC, HA, H), h = p => hF([p])[0];
  B.form(f, [[730, 570], [784, 566], [830, 600], [830, 690], [800, 712], [762, 660]], B.SK(f, C.skinF), () => { for (const l of [[[744, 566], [780, 620], [812, 690]], [[764, 546], [800, 600], [824, 660]]]) fo(l, 9, C.skinF); });
  G.shock; F2.head(f, hF, sk, { gaunt: 1, old: 1, lid: 0.5, eye: '#d7dcc0', pupil: '#1d2219', mouth: 'shut', ear: false, browCol: '#5d5c50', browW: 3.4, lip: '#7d7f72', out: { brow: [0.41, -0.13], nas: [0.36, -0.05], bridge: [0.47, 0.03], tip: [0.58, 0.2], under: [0.5, 0.215], sept: [0.41, 0.19], ulip: [0.4, 0.24], mouth: [0.36, 0.272], llip: [0.385, 0.31], dip: [0.34, 0.35], chin: [0.44, 0.43], chin2: [0.38, 0.51], jaw: [0.2, 0.49] } });
  clip(f, hF([[0.06, -0.51], [0.29, -0.43], [0.41, -0.13], [0.6, 0.2], [0.42, 0.24], [0.44, 0.43], [0.38, 0.51], [0.2, 0.49], [-0.05, 0.4], [-0.3, 0.3], [-0.4, -0.3]]), () => { FL(hF([[-0.5, -0.6], [0.02, -0.5], [0.08, -0.2], [0.02, 0.1], [0.08, 0.36], [0.2, 0.6], [-0.5, 0.6]]), sk.dd, 0.55); // the hood's shade
    for (const l of [[[0.14, 0.2], [0.2, 0.3], [0.18, 0.44]], [[0.07, 0.12], [0.1, 0.26], [0.07, 0.38]]]) f.stroke(hF(l), 5, sk.dd, { op: 0.7 }); for (let i = 0; i < 4; i++) f.stroke(hF([[0.33 + i * 0.022, 0.215], [0.335 + i * 0.022, 0.25]]), 2, INK, { op: 0.6 }); FL(hF([[0.5, 0.08], [0.56, 0.17], [0.53, 0.19], [0.48, 0.12]]), '#f2f1de', 0.7); });
  { const w = h([0.455, 0.05]); f.flat(ell(w, 6, 5, 0, 8), '#8a8d72', { stroke: INK, sw: 1.3 }); f.line([w, add(w, [9, -7])], 1.2, '#d8d6c2'); f.line([w, add(w, [10, 0])], 1.2, '#d8d6c2'); }
  // grey hair escaping, and the mould that has got in under it
  for (const [a, b, c, w] of [[[0.1, -0.44], [0.16, -0.2], [0.06, 0.06], 9], [[0.02, -0.42], [0.06, -0.12], [-0.02, 0.2], 10], [[0.16, -0.46], [0.26, -0.3], [0.24, -0.14], 6], [[-0.04, -0.3], [-0.0, 0.1], [0.06, 0.4], 9]]) { const l = hF([a, b, c]); f.stroke(l, w + 3, INK); f.stroke(l, w, '#8f8d80'); f.stroke(l.map(q => add(q, [1.5, -1])), w * 0.35, '#d9d7c8'); }
  B.mould(f, h([0.16, -0.43]), 22, 9, { k: 1.15 }); B.mould(f, h([0.04, -0.3]), 11, 15, { k: 1 });

  // ---- the hood: one long strip of grave linen wound over the head, its tail down the back
  f.bone('hood');
  { const o = hF([[0.36, -0.42], [0.24, -0.56], [0.04, -0.66], [-0.2, -0.66], [-0.42, -0.54], [-0.58, -0.34], [-0.62, -0.06], [-0.54, 0.22], [-0.38, 0.44], [-0.16, 0.62], [0.02, 0.62], [0.05, 0.44], [-0.03, 0.2], [-0.02, -0.06], [0.06, -0.28], [0.2, -0.4]]);
    // the tail, thrown over the hump
    const t = [h([-0.5, -0.1]), [724, 580], [650, 556], [580, 578], [520, 640], [484, 720], [470, 780]], tl = F2.tube(t, [60, 66, 60, 54, 48, 42, 36], { curve: true }); const tp = [...tl.poly.slice(0, tl.S.length), ...B.rags(f, [tl.at(6, 1), tl.at(6, -1)], 26, [-0.2, 1], 9), ...tl.poly.slice(tl.S.length)];
    split(f, () => B.form(f, tp, B.CL(f, hood, { maxShade: 9 }), () => { F2.shadeForm(f, tl, tl.normal(2)[1] < 0 ? 1 : -1, hood, { edge: 0.3 }); fo(tl.run(0.4, 3, 0.1), 10, hood); fo(tl.run(2.4, 5.8, -0.2), 9, hood, { open: 1 }); }), [['torso', side([750, 584], [-1, 0], 90)], ['hood', side([750, 584], [1, 0], 90)]]);
    f.bone('hood'); B.form(f, o, B.CL(f, hood, { maxShade: 16, inkHeavy: 4 }), () => { FL(hF([[-0.7, -0.4], [-0.4, -0.3], [-0.3, 0.1], [-0.14, 0.4], [0.1, 0.7], [-0.7, 0.7]]), hood.d, 0.7); FL(hF([[-0.7, -0.2], [-0.5, -0.1], [-0.44, 0.2], [-0.24, 0.5], [-0.1, 0.7], [-0.7, 0.7]]), hood.dd, 0.5); FL(hF([[-0.2, -0.6], [0.08, -0.62], [0.24, -0.5], [0.06, -0.44], [-0.2, -0.44]]), hood.l, 0.5);
      for (const [a, b, c] of [[[0.3, -0.5], [-0.1, -0.52], [-0.5, -0.36]], [[0.2, -0.42], [-0.16, -0.38], [-0.58, -0.12]], [[0.08, -0.26], [-0.24, -0.16], [-0.58, 0.12]], [[0.0, -0.06], [-0.26, 0.06], [-0.46, 0.34]], [[0.0, 0.16], [-0.2, 0.28], [-0.3, 0.5]], [[0.06, 0.4], [-0.08, 0.48], [-0.12, 0.62]]]) { const l = hF([a, b, c]); f.stroke(l, 5, INK, { op: 0.85 }); f.line(l.map(q => add(q, [2, -5])), 3, hood.l, { op: 0.45 }); f.stroke(l.map(q => add(q, [-2, 6])), 8, hood.d, { op: 0.7 }); } });
    f.stroke(hF([[0.36, -0.42], [0.2, -0.4], [0.06, -0.28], [-0.02, -0.06], [-0.03, 0.2], [0.05, 0.44]]), 5, INK); B.rime(f, hF([[-0.6, -0.2], [-0.5, -0.45], [-0.3, -0.62], [-0.06, -0.68], [0.14, -0.62]]), 12); B.mould(f, h([-0.36, 0.2]), 15, 18, { k: 1.1 }); }
  f.bone('torso'); B.rime(f, [[430, 690], [480, 600], [548, 530], [620, 500]], 14);

  // ---- the near arm: bound to the elbow, bare and green from there
  { const w = [102, 94, 70, 60, 40]; F3.limb2(f, SN, EN, WN, [90, 80, 60, 60, 36], green, ['upperarm_n', 'forearm_n'], { after: ({ pv, h: q }) => { FL([pv(-0.1, 60), pv(0.32, 60), pv(0.4, 0), pv(0.3, -60), pv(-0.1, -60)], sk.c, 0.55); for (const k of [-0.25, 0.15]) f.stroke([pv(0.3, q[3] * k), pv(0.7, q[4] * k), pv(1, q[4] * k)], 4, green.d, { op: 0.8 }); F3.marbling(f, pv(0.9, 4), Math.atan2(EN[1] - WN[1], EN[0] - WN[0]), 34, '#26331f', 3); } });
    const T = F2.tube([add(SN, [-6, -26]), lerp(SN, EN, 0.5), lerp(SN, EN, 0.96)], [w[0], w[1], 84], { curve: true, bp: [[0, 0.6, 0.12, 0.4]] }), m = T.S.length, sl = [add(T.at(0, 0.0), [6, -44]), add(T.at(0, 0.62), [4, -34]), add(T.at(0.06, 1.0), [0, -8]), ...T.poly.slice(3, m), ...B.rags(f, [T.at(2, 1), T.at(2, -1)], 30, [0.1, 1], 11), ...T.poly.slice(m, 2 * m - 3), add(T.at(0.06, -1.0), [0, -8]), add(T.at(0, -0.62), [2, -34])];
    const gs = pal('#66645a', { d: '#3c3d39', dd: '#1f2122', l: '#9c9886' });   // the sleeve catches more of the light than the gown behind it
    require('./kit_motionB').clothArm(f, add(SN, [-10, 2]), add(EN, [-4, 6]), lp(EN, WN, 0.4), [124, 114, 92, 82, 66], gs, ['upperarm_n', 'forearm_n'], { root: 0.35, slack: 0.5, cuff: false, after: ({ a, h }) => { const k = [a(0.5, h[1] * 0.5), a(0.56, h[1] * 0.0), a(0.74, h[1] * 0.1), a(0.7, h[1] * 0.62)]; f.flat(k.map(q => [...q, 1]), '#7d7460', { stroke: INK, sw: 2 }); for (let i = 0; i < 4; i++) f.line([lerp(lerp(k[i], k[(i + 1) % 4], 0.3), k[(i + 2) % 4], -0.06), lerp(lerp(k[i], k[(i + 1) % 4], 0.3), k[(i + 2) % 4], 0.1)], 2.6, '#c9bf9c'); } });
    if (0) B.form(f, sl, B.CL(f, gown, { inkHeavy: 4 }), () => { F2.shadeForm(f, T, T.normal(1)[0] > 0 ? 1 : -1, gown, { edge: 0.42, dOp: 0.6, ddOp: 0.4 }); fo([T.at(1.9, 0.6), T.at(1.5, 0), T.at(1.1, -0.7)], 13, gown); fo([T.at(1.75, -0.2), T.at(1.3, 0.3), T.at(0.8, 0.8)], 11, gown); fo(T.run(0.1, 1.3, t => 0.5 - t * 0.6), 13, gown); fo(T.run(0.5, 1.9, t => -0.5 + t * 0.5), 12, gown, { open: 1 }); fo(T.run(0.9, 1.95, -0.55), 11, gown, { open: 1 }); });
    f.bone('forearm_n'); G.windings(f, lp(EN, WN, 0.34), lp(EN, WN, 0.64), 62, 50, 3, lin); { const p = lp(EN, WN, 0.56, 22); f.part([p, add(p, [12, 2]), add(p, [16, 50]), add(p, [8, 92], 1), add(p, [2, 60]), add(p, [-8, 78]), add(p, [-6, 30])], B.CL(f, lin, { maxShade: 4 })); } }
  // the needle: a rib whittled to a point, a long thread
  f.bone('torso'); { const a = [486, 664], b = [560, 572]; f.line([a, b], 9, INK); f.line([a, b], 5.4, '#d6cba8'); f.line([lerp(a, b, 0.06), lerp(a, b, 0.9)].map(q => add(q, [1, -1])), 1.6, '#f6efd4'); const e = lerp(a, b, 0.9); f.line([e, add(e, [14, 26]), [548, 660], [520, 710], [500, 760]], 2, '#d8d2b8'); }

  // ---- the bowl, the hand under it, and the hand over it
  // the last turns of linen run over the far wrist, so hand and arm are one
  const wrist = () => { const w = [[806, 928], [872, 898], [897, 950], [878, 990], [842, 1010], [814, 1001], [800, 970]]; B.form(f, w, B.CL(f, C.linenD, { cast: false, inkW: 1.8, inkHeavy: 3 }), () => { FL([[790, 1000], [850, 985], [910, 930], [910, 1040], [790, 1050]], C.linenD.d, 0.6); for (const k of [0, 24, 50]) f.line([[798 + k, 962 - k * 0.3], [826 + k * 0.9, 996 - k * 0.2], [842 + k * 0.9, 1036 - k * 0.4]], 2.4, INK, { op: 0.75 }); }); };
  f.bone('hand_f'); const palm = F3.hand(f, WF, -0.06, 176, greenF, { view: 'back', fl: -1, curls: [0.5, 0.42, 0.36, 0.3], cdir: -1, spread: 0.1, sq: 0.9, thumb: null });
  f.bone('hand_f'); wrist();
  f.bone('bowl'); const bw = 146, F = q => q.map(([x, y, z]) => [BC[0] + x * bw, BC[1] + y * bw, z]), W = C.wood;
  f.flat(F(ell([0, 0], 1, 0.17, 0, 26)), '#1a1714', { stroke: INK, sw: 3 });
  { const s = F([[-0.9, 0], [-0.7, -0.12], [-0.46, -0.24], [-0.24, -0.3], [0.0, -0.4], [0.2, -0.31], [0.44, -0.28], [0.66, -0.13], [0.9, 0], [0.4, 0.14], [-0.4, 0.14]]), S = pal('#b3bab2', { d: '#6d7b7d', dd: '#3b4649', l: '#eef2ea' }); B.form(f, s, { fill: S.c, shadow: S.d, light: S.l, shade: 0.2, inkW: 1.6, inkHeavy: 3, hatch: false }, () => { FL(F([[-1, -0.2], [-0.24, -0.3], [-0.16, -0.05], [-0.3, 0.2], [-1, 0.2]]), S.d, 0.7);
      for (let i = 0; i < 90; i++) { const x = rnd(f, -0.86, 0.86), y = rnd(f, -0.36, 0.12), r = rnd(f, 0.02, 0.06), a = rnd(f, 0, 3), q = frame(F([[x, y]])[0], a, r * bw); f.flat(q([[-1, -0.4, 1], [0.2, -0.9, 1], [1, 0, 1], [0, 0.9, 1]]), x < -0.2 ? [S.d, S.c, S.dd][i % 3] : [S.l, S.c, S.d][i % 3], { stroke: '#39464a', sw: 0.8 }); f.line(q([[-0.8, -0.4], [0.2, -0.8]]), 1.3, '#ffffff', { op: 0.6 }); } }); }
  { const b = F([[-1.02, 0], [-0.7, 0.13], [0, 0.185], [0.7, 0.13], [1.02, 0], [0.97, 0.18], [0.8, 0.4], [0.5, 0.56], [0.34, 0.6], [0.32, 0.68], [-0.32, 0.68], [-0.34, 0.6], [-0.5, 0.56], [-0.8, 0.4], [-0.97, 0.18]]); B.form(f, b, { fill: W.c, shadow: W.d, light: W.l, shade: 0.12, inkW: 2, inkHeavy: 4, hatch: false }, () => { FL(F([[-1.1, 0], [-0.5, 0.16], [-0.36, 0.5], [-0.2, 0.8], [-1.1, 0.8]]), W.d, 0.8); FL(F([[-1.1, 0.0], [-0.8, 0.12], [-0.7, 0.4], [-0.4, 0.7], [-1.1, 0.7]]), W.dd, 0.5); FL(F([[0.4, 0.2], [0.86, 0.12], [0.78, 0.3], [0.5, 0.44]]), W.l, 0.5); for (const v of [0.1, 0.2, 0.31, 0.42]) { const k = 1 - v * 0.75; f.line(F([[-k, v * 0.9], [-0.5 * k, v + 0.12], [0, v + 0.165], [0.5 * k, v + 0.12], [k, v * 0.9]]), 2, v === 0.2 ? INK : W.dd, { op: 0.65 }); }
      for (let i = 0; i < 22; i++) { const x = rnd(f, -0.8, 0.8), y = rnd(f, 0.14, 0.5) - Math.abs(x) * 0.12; f.stroke(F([[x, y], [x + 0.08, y + 0.02], [x + 0.17, y + 0.01]]), 2.4, i % 2 ? W.dd : W.l, { op: 0.5 }); } });
    // the split it once had, laced with gut
    const cr = F([[0.52, 0.15], [0.47, 0.28], [0.53, 0.4], [0.44, 0.54]]); f.stroke(cr, 5, INK); for (const t of [0.2, 0.45, 0.7]) { const p = lerp(cr[0], cr[3], t); f.line([add(p, [-12, -3]), add(p, [12, 5])], 5, INK); f.line([add(p, [-12, -3]), add(p, [12, 5])], 2.6, '#c9b98c'); f.flat(ell(add(p, [-13, -3]), 2.4, 2.4, 0, 6), INK); f.flat(ell(add(p, [13, 5]), 2.4, 2.4, 0, 6), INK); }
    f.line(F([[-1.02, 0], [-0.7, 0.13], [0, 0.185], [0.7, 0.13], [1.02, 0]]), 7, INK); f.line(F([[-1.0, -0.01], [-0.7, 0.115], [0, 0.17], [0.7, 0.115], [1.0, -0.01]]), 3.4, W.l); B.rime(f, F([[0.1, 0.17], [0.5, 0.15], [0.94, 0.03]]), 8); B.ice(f, [...F([[-0.86, 0.36], [-0.62, 0.52], [0.7, 0.48], [0.88, 0.32]])].map(([x, y], i) => [x, y - 3, [34, 22, 40, 24][i], 6])); }
  // the cold standing off the salts: thin and rising, no more than breath
  B.breath(f, [[...F([[-0.5, -0.2]])[0], 150, 26, 11], [...F([[0.42, -0.28]])[0], 190, 30, 13], [...F([[0.78, -0.08]])[0], 130, 20, 9]]);
  // two fingers of the far hand come up over the bowl's foot toward us
  f.bone('hand_n'); { const a = 0.72, L = 158; F3.hand(f, WN, a, L, green, { view: 'back', fl: 1, curls: [0.5, 0.62, 0.72, 0.8], cdir: 1, spread: 0.1, sq: 0.86, thumb: [-0.1, 0.55], nail: 0.07, nailC: '#3c4433' });
    const t = add(WN, rot([L * 0.96, L * 0.14], a)); for (let i = 0; i < 26; i++) { const y = f.r(), p = add(t, [rnd(f, -5, 5) * (1 + y * 2), 6 + y * 66]), r = rnd(f, 1.6, 3.6); f.flat([[p[0] - r, p[1], 1], [p[0], p[1] - r, 1], [p[0] + r, p[1], 1], [p[0], p[1] + r, 1]], i % 3 ? '#e8ede6' : '#93a2a2', { stroke: '#39464a', sw: 0.6 }); } }
  f.bone('forearm_n'); B.mould(f, lp(EN, WN, 0.78, -12), 13, 7, { k: 0.8 });
}
module.exports = { rotWitch, heroes: [{ key: 'rot_witch', name: 'Rot Witch', tier: 'elite', w: 1100, h: 1400, flip: true, build: rotWitch }] };
