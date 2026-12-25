// World VII, the Ice-Edge Orca, redrawn (2026-12-23, art/process/GRADING.md). "It learned to slide onto the ice for seals. Sailors stand
// closer to the edge." A bull orca, dead and still hunting: he has thrown himself out of the lead, belly on the floe, chest braced on two
// round paddles, head up and jaws open; behind him the stock of the tail goes down into black water and the flukes stand up out of it,
// about to drive. Body: one spindle, deepest at the shoulders; no neck; a blunt melon over a short jaw; the eye low, just ahead of the
// white patch. Fin a man and a half high, gone soft at the tip as a sick bull's does, a bite out of its trailing edge.
//   Drowned: belly slack in pale wrinkles, hide lifting in sheets on the flank. Frozen: rime on every upper edge, the blowhole plugged.
//   Seen from his right side, facing right. The hole in the ice is ground, and does not move with him.
'use strict';
const Q = require('./kit_fleet2');
const { E, INK, T, cap, egg, ridge, cut, bump, fold, solid, share, half, repaint, rind, rim, rimeOn, needles, icicle, floe, crack, clipDraw } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame, Fig } = E;
const BLK = ['#a9bccb', '#50647a', '#28313f', '#171c26', '#090b11'], WHT = ['#f7f8f3', '#d8dcda', '#a9b1b6', '#717b8b', '#434a5e'], GRY = ['#bcc8d0', '#8495a2', '#5a6977', '#3a4552', '#1d232d'], FL = ['#d79c98', '#a96a6c', '#763f48', '#48222f', '#22111b'], GY = 1070;
const BTH = [0.972, 0.86, 0.5, 0.17];

function orca() {
  const f = new Fig(Q.base(5073, 1100, { inkW: 2, inkHeavy: 4.6 }));
  const HJ = [1400, 730], JH = [1424, 742];
  f.joint('body', [1010, 930]).joint('head', HJ, 'body').joint('jaw', JH, 'head').joint('fin', [1010, 650], 'body').joint('tail', [600, 960], 'body').joint('flipper_n', [1262, 900], 'body').joint('flipper_f', [1390, 880], 'body').joint('harpoon', [1130, 860], 'body').joint('net', [1590, 838], 'jaw');

  // ---- the lead and the floe
  f.bone('root'); f.flat([[620, 1062], [800, 1050], [1200, 1052], [1480, 1058], [1560, 1068], [1440, 1080], [900, 1084], [680, 1078]], '#0c121b', { op: 0.5 });
  Q.lead(f, 70, 760, 1056, 62); for (const [x, y, w, h] of [[120, 1034, 48, 40], [250, 1030, 40, 34], [430, 1034, 34, 30]]) floe(f, [x, y], w, h);

  // ---- flukes: stock up out of the water, two blades seen from behind and below, the notch between them
  f.bone('tail');
  { const M = [cap([[330, 1080], [300, 960], [262, 850], [240, 780]], [74, 58, 40, 40], 0.95), cap([[240, 800], [150, 738], [70, 730], [22, 762]], [40, 40, 26, 6], 0.5), cap([[240, 800], [310, 712], [392, 672], [452, 676]], [42, 42, 27, 6], 0.5), cap([[226, 772], [146, 716], [80, 706]], [22, 24, 12], 0.45), cap([[250, 770], [310, 690], [380, 650]], [22, 24, 12], 0.45), ridge([[320, 1040], [288, 920], [248, 800]], [10, 12, 8], 0.8), cut([[232, 700], [240, 760]], [12, 5], 1)];
    // the small of his back between the two: down into the lead and up again into the stock, never quite under
    solid(f, [cap([[640, 960], [540, 1012], [450, 1046], [384, 1040], [336, 990], [306, 900]], [74, 62, 54, 54, 56, 44], 0.95), ridge([[600, 910], [520, 962], [440, 996], [380, 990], [330, 930]], [9, 9, 9, 9, 8], 0.8)], BLK, { step: 4, soft: 24, th: BTH, hatch: 13, iw: 1.7, ih: 4.2, ro: { hl: 26, hw: 2 }, within: [(x, y) => 1060 + 4 * Math.sin(x * 0.07) - y], open: p => p[0] > 600 || p[1] < 920 }); rind(f, [[372, 984], [430, 992], [500, 970]], 12, { side: -1 });
    const w = Q.reg([[-20, 600], [500, 560], [500, 1060], [430, 1066], [380, 1052], [330, 1064], [280, 1050], [230, 1062], [-20, 1070]]);
    solid(f, M, BLK, { step: 4, soft: 24, th: BTH, hatch: 13, iw: 1.7, ih: 4.2, ro: { hl: 26, hw: 2 }, within: [w, (x, y) => (y - 742) * 0.8 + Math.abs(x - 238) * 1.9 - 10], after: info => { repaint(f, info, [[190, 742], [130, 724], [70, 728], [40, 752], [96, 768], [170, 784], [222, 812]], WHT.map(c => mix(c, '#28313f', 0.35)), { step: 4, ro: { hl: 24, hw: 1.8 } }); for (let i = 0; i < 9; i++) f.stroke([[232 - i * 4, 800 - i * 2], [170 - i * 12, 752], [118 - i * 11, 744 + i]], 2, '#10141c', { op: 0.5 }); for (const l of [[[286, 960], [270, 900], [256, 850]], [[318, 1010], [300, 940], [284, 890]]]) f.stroke(l, 3, '#8ea2b2', { op: 0.5 }); } });
    rind(f, [[24, 752], [80, 702], [150, 706], [214, 754]], 13); rind(f, [[262, 748], [312, 676], [386, 636], [450, 668]], 14); rind(f, [[296, 860], [330, 950], [364, 1030]], 9); icicle(f, 60, 772, 34, 8); icicle(f, 104, 780, 58, 10); icicle(f, 396, 706, 46, 9); icicle(f, 432, 694, 24, 7);
    for (const x of [262, 300, 344, 392]) f.stroke([[x - 26, 1062], [x, 1054], [x + 28, 1063]], 5, '#c8dce7', { op: 0.9 }); }

  // ---- far flipper, ahead of him, in the shade
  f.bone('flipper_f');
  solid(f, [cap([[1380, 850], [1440, 950], [1530, 1030]], [80, 66, 34]), cap([[1520, 1022], [1580, 1048]], [36, 16])], BLK.map(c => mix(c, '#0c1018', 0.3)), { step: 4, soft: 18, th: BTH, hatch: 13, iw: 1.7, ih: 4.2, open: p => p[1] < 830, after: () => { for (let i = 0; i < 3; i++) f.stroke([[1440 + i * 20, 930 + i * 8], [1490 + i * 20, 994 + i * 6], [1550 + i * 8, 1036 + i * 2]], 3, '#0a0c12', { op: 0.7 }); } }); rind(f, [[1470, 900], [1520, 962], [1590, 1026]], 13);

  // ---- the fin
  f.bone('fin');
  { const M = [cap([[1040, 700], [1006, 520], [956, 360], [890, 268]], [108, 72, 44, 20], 0.42), cap([[960, 700], [958, 560], [930, 430], [884, 318]], [80, 50, 32, 16], 0.42), cap([[896, 276], [850, 262], [812, 290], [796, 330]], [24, 24, 16, 5], 0.6), ridge([[1100, 660], [1052, 500], [988, 340], [916, 262]], [16, 15, 12, 8], 0.55), cut([[960, 660], [952, 540], [916, 410]], [18, 16, 10], 0.4)];
    const bite = (x, y) => { const v = Math.max(-60, Math.min(1e3, Math.hypot(x - 862, y - 474) - 48 - 7 * Math.sin(Math.atan2(y - 474, x - 862) * 7))); return v; };
    const FI = solid(f, M, BLK, { step: 4, soft: 26, th: [0.955, 0.83, 0.5, 0.2], hatch: 13, iw: 1.8, ih: 4.6, ro: { hl: 26, hw: 2 }, within: [bite], open: p => p[1] > 640, after: ({ lam }) => { for (const l of [[[900, 640], [912, 560], [904, 500]], [[1010, 640], [990, 520], [946, 410]], [[1056, 620], [1024, 480], [968, 350]]]) f.stroke(l, 3.4, '#0b0e15', { op: 0.65 }); for (const [x, y, l] of [[1000, 560, 80], [1012, 548, 96], [1024, 540, 70]]) f.stroke([[x, y], [x - 26, y + l * 0.5], [x - 34, y + l]], 5, '#8697a5', { op: 0.75 });
      for (let i = 0; i < 26; i++) { const a = -0.9 + i * 0.075; f.stroke([[862 + Math.cos(a) * 50, 474 + Math.sin(a) * 50], [862 + Math.cos(a) * 62, 474 + Math.sin(a) * 60]], 3.4, i % 3 ? '#6b4a54' : '#c4b9bb', { op: 0.75 }); } } });
    rimeOn(f, FI, [1130, 610], [830, 258], 20); icicle(f, 838, 306, 34, 9); }

  // ---- upper jaw and melon are the head bone; ribs, belly and stock the body: one hide
  const far = (() => { // inside the mouth first: far side of the lower jaw, tongue, throat
    f.bone('jaw');
    f.bone('head'); f.flat([[1410, 660], [1500, 690], [1600, 690], [1672, 676], [1684, 690], [1620, 722], [1560, 748], [1480, 752], [1410, 736]], '#160b12'); f.bone('jaw'); f.flat([[1396, 690], [1480, 726], [1568, 754], [1566, 784], [1600, 818], [1590, 830], [1500, 806], [1420, 784]], '#160b12');
    solid(f, [cap([[1440, 724], [1530, 746], [1622, 776]], [34, 34, 18], 0.9), ridge([[1450, 716], [1540, 734], [1620, 764]], [7, 7, 5], 1)], FL, { step: 3.6, soft: 10, after: () => f.stroke([[1450, 728], [1540, 748], [1614, 776]], 4, '#2a1520', { op: 0.7 }) }); });
  far();
  const tooth = (r, a, l, w, o = {}) => { const F = frame(r, a, 1), b = l * 0.16 * (o.b || 1), p = F([[-6, -w], [l * 0.45, -w * 0.78 + b * 0.4], [l * 0.82, -w * 0.3 + b], [l, b * 1.5, 1], [l * 0.75, w * 0.5 + b], [l * 0.4, w * 0.86 + b * 0.4], [-6, w]]), t = o.dark ? T.ivory.map(c => mix(c, '#241c26', 0.45)) : T.ivory; f.flat(p, t[1], { stroke: INK, sw: 2.2 }); f.flat(F([[-6, 0], [l * 0.5, b * 0.6], [l * 0.95, b * 1.45], [l * 0.72, w * 0.5 + b], [l * 0.4, w * 0.8 + b * 0.4], [-6, w * 0.9]]), t[2], { op: 0.95 }); f.stroke(F([[0, -w * 0.5], [l * 0.4, -w * 0.4 + b * 0.4], [l * 0.75, b]]), 2, '#fffbe9', { op: 0.9 }); f.stroke(F([[-6, -w * 0.9], [l * 0.12, 0], [-6, w * 0.9]]), 4, '#6f5a4e', { op: 0.7 }); };
  for (let i = 0; i < 8; i++) tooth([1500 + i * 20, 772 + i * 7.4], -1.62 + i * 0.03, 26 + (i % 3) * 4, 7.5, { dark: true });

  // lower jaw, near side: white-chinned, a lip of black, the near teeth standing in it
  const jawM = [cap([[1400, 770], [1500, 822], [1600, 862], [1672, 870]], [86, 62, 40, 24], 1), egg([1420, 810], 90, 60, 0.4, 56), ...fold([[1384, 800], [1440, 846], [1520, 876]], 9, 0.8, { L: f.L }), ...fold([[1376, 836], [1430, 878], [1490, 896]], 9, 0.8, { L: f.L }), cut([[1430, 760], [1530, 804], [1640, 848]], [7, 8, 5], 0.8)];
  const near = [[1476, 776, 30], [1502, 786, 36], [1528, 797, 40], [1554, 808, 42], [1580, 819, 40], [1606, 830, 38], [1632, 840, 33], [1655, 848, 26]];
  for (const [i, [x, y, l]] of near.entries()) if (i !== 2) tooth([x, y + 6], -1.7 + i * 0.05 + (i % 2) * 0.06, l * 1.04, 10); else { f.flat([[x - 9, y + 4], [x - 7, y - 14], [x - 1, y - 9], [x + 3, y - 17], [x + 9, y + 4]], T.ivory[2], { stroke: INK, sw: 2.2 }); }
  solid(f, jawM, BLK, { step: 4, soft: 22, th: BTH, hatch: 13, iw: 1.9, ih: 4.8, ro: { hl: 24, hw: 2 }, open: p => p[0] < 1440, within: [(x, y) => (y - (768 + (x - 1450) * 0.43)) * 0.9 + (x < 1450 ? (1450 - x) * 1 : 0)], after: info => { repaint(f, info, [[1340, 850], [1420, 836], [1520, 858], [1600, 874], [1700, 878], [1700, 940], [1340, 960]], WHT, { step: 4, ro: { hl: 24, hw: 1.9 } }); f.stroke([[1452, 774], [1540, 812], [1640, 852], [1692, 862]], 7, '#5d4650', { op: 0.9 }); f.stroke([[1452, 770], [1540, 807], [1640, 847]], 2.4, '#b48d90', { op: 0.8 }); for (const l of [[[1384, 800], [1440, 848], [1524, 878]], [[1376, 836], [1430, 880], [1490, 898]]]) f.stroke(l, 4.4, '#2a2f3d', { op: 0.75 }); for (const [x, y] of [[1470, 850], [1496, 862], [1540, 852]]) crack(f, [x, y], 1.2, 26, 2.4); } });

  const M = [cap([[400, 1150], [620, 1006], [800, 905], [990, 838], [1190, 765], [1370, 682]], [70, 128, 172, 214, 212, 178], 1), egg([1020, 930], 300, 146, -0.12, 140), egg([1230, 860], 190, 150, -0.4, 120), cap([[1370, 680], [1480, 616], [1590, 590], [1690, 606]], [170, 122, 80, 34], 1), egg([1530, 560], 110, 72, 0.15, 74),
    bump([1200, 700], 150, 80, -0.35, 26), bump([880, 830], 180, 90, -0.3, 24), bump([1470, 640], 70, 34, -0.15, 18), ridge([[1450, 690], [1540, 668], [1630, 650]], [12, 13, 9], 0.7)];
  const belly = [[[820, 1000], [960, 1040], [1090, 1040]], [[900, 968], [1040, 1008], [1180, 980]], [[1010, 930], [1130, 950], [1240, 918]], [[1180, 960], [1260, 930], [1320, 880]], [[1110, 890], [1210, 890], [1300, 850]]]; belly.forEach(p => M.push(...fold(p, 13, 1, { L: f.L })));
  const wat = (x, y) => (x < 790 ? 1050 + 3 * Math.sin(x * 0.09) + 3 * Math.sin(x * 0.21) : 1064) - y;
  const draw = () => solid(f, M, BLK, { step: 5, soft: 40, th: BTH, hatch: 14, iw: 1.3, ih: 3.4, pen: 1.55, ro: { hl: 30, hw: 2.2 }, within: [wat, (x, y) => 712 - y + (x < 1440 ? (1440 - x) * 1.6 : 0) - Math.max(0, x - 1440) * 0.2], open: p => p[1] > 690 && p[0] > 1380 && p[0] < 1470 && p[1] > 704, after: info => {
    const RO = { step: 5, hatch: 22, ro: { hl: 24, hw: 1.7, hop: 0.38 } };
    repaint(f, info, [[640, 1060], [760, 1022], [900, 984], [1010, 962], [1110, 958], [1210, 910], [1300, 846], [1390, 812], [1460, 790], [1500, 840], [1440, 960], [1200, 1100], [640, 1100]], WHT, Object.assign({}, RO, { th: [0.95, 0.74, 0.42, 0.12] }));   // throat and belly
    repaint(f, info, [[690, 990], [760, 930], [850, 880], [940, 872], [900, 922], [830, 962], [770, 1010], [720, 1040]], WHT, RO);                      // the lobe that runs up the flank
    repaint(f, info, [[1326, 640], [1372, 596], [1430, 572], [1474, 574], [1480, 592], [1444, 618], [1390, 646], [1344, 658]], WHT, RO); // eye patch
    repaint(f, info, [[800, 742], [880, 690], [960, 672], [1010, 690], [984, 726], [900, 760], [836, 782], [790, 800], [772, 780]], GRY, RO);           // saddle
    for (const p of belly) f.stroke(Q.spline(p, 5), 5, '#2c3142', { op: 0.75 });
    for (let i = 0; i < 40; i++) { const x = 840 + f.r() * 480, y = 1050 - Math.max(0, x - 1000) * 0.42 - f.r() * 60; f.stroke([[x, y], [x + 18, y + 4], [x + 40, y - 6]], 2, '#4b5264', { op: 0.6 }); }
    // hide lifting off in sheets: a dark raw bed, the loose edge pale and curled over it
    for (const [c, s, a] of [[[1010, 800], 1.15, -0.3], [[1130, 742], 0.8, -0.45], [[850, 868], 0.75, -0.2]]) { const F = frame(c, a, s), top = [[-70, 6], [-50, -16], [-22, -12], [4, -26], [34, -14], [66, -20]], bed = [...top, [58, 6], [30, 18], [6, 12], [-20, 28], [-46, 18]]; f.flat(F(bed), '#3a2a38', { stroke: INK, sw: 1.8 }); for (let i = 0; i < 6; i++) f.stroke(F([[-50 + i * 20, -8], [-44 + i * 20, 6], [-46 + i * 20, 18]]), 3, i % 2 ? '#6d5562' : '#21151f', { op: 0.75 }); const fl = F([[-46, 18], [-20, 28], [6, 12], [30, 18], [58, 6], [54, 24], [26, 40], [2, 30], [-24, 48], [-48, 34]]); f.flat(fl, '#8b98a4', { stroke: INK, sw: 1.8 }); f.stroke(F([[-44, 26], [-18, 38], [8, 22], [32, 30]]), 4, '#d5dee3', { op: 0.85 }); for (const x of [-30, 14, 44]) f.stroke(F([[x, 26], [x + 4, 36]]), 2.4, '#3a4552', { op: 0.7 }); }
    for (const [x, y, l, a] of [[1230, 660, 150, 0.32], [1244, 640, 160, 0.3], [1258, 622, 130, 0.28], [720, 900, 110, 0.5], [734, 884, 120, 0.48]]) { const e = p => add([x, y], rot(p, a)); f.stroke([e([0, 0]), e([l * 0.5, -7]), e([l, 2])], 5, '#93a4b1', { op: 0.85 }); f.stroke([e([4, 4]), e([l * 0.5, -2]), e([l, 6])], 2.4, '#0a0c12', { op: 0.6 }); }
    for (let i = 0; i < 26; i++) { const x = 700 + f.r() * 640, y = 700 + f.r() * 180 - (x - 700) * 0.12; f.stroke([[x, y], [x + 22, y - 9], [x + 50 + f.r() * 30, y - 24]], 1.8, f.r() < 0.5 ? '#0a0c12' : '#5f7284', { op: 0.5 }); }   // wet light and scratches along the grain of him
    f.stroke([[1424, 712], [1450, 700], [1540, 690], [1640, 680], [1700, 672]], 8, '#5d4650', { op: 0.9 });
  } });
  const cA = [1390, 660], dA = norm([0.9, -0.42]);
  // the back runs on under the head as a round about its joint, so no wedge opens in the nape when he bows
  const nape = (() => { const m = [dA[1], -dA[0]], at = (u, v) => add(HJ, add(mul(dA, u), mul(m, v))), P = [at(-3000, 3000), at(0, 3000)]; for (let a = 90; a >= 35; a -= 5) { const t = a * Math.PI / 180; P.push(at(Math.cos(t) * 250, Math.sin(t) * 250)); } P.push(at(34, 0), at(34, -3000), at(-3000, -3000)); return 'M' + P.map(p => p.map(v => v.toFixed(1)).join(',')).join('L') + 'Z'; })(); const BI = share(f, draw, [['body', nape], ['head', half(cA, dA, 60)]]);

  // ---- the head's furniture
  f.bone('head');
  { const up = [[1470, 700, 26], [1496, 698, 33], [1522, 696, 38], [1548, 694, 40], [1574, 691, 40], [1600, 688, 37], [1626, 684, 33], [1650, 680, 28], [1672, 674, 22]]; up.forEach(([x, y, l], i) => tooth([x + 6, y + 2], 1.62 - i * 0.025 - (i % 2) * 0.05, l, 9.5, { b: -1 })); for (const [x, y] of up.slice(1, 7)) if (f.r() < 0.5) icicle(f, x + 18, y + 6, 14 + f.r() * 22, 5);
    f.stroke([[1450, 694], [1560, 684], [1650, 670], [1712, 650]], 9, '#241a24'); f.stroke([[1470, 688], [1560, 678], [1650, 664]], 3, '#8f7a82', { op: 0.8 });
    // the eye: low, ahead of the patch; dead, a dull blue, lids swollen
    f.flat([[1484, 637], [1496, 630], [1510, 631], [1518, 638], [1506, 643], [1492, 643]], '#6d8590', { stroke: INK, sw: 2.4 }); f.flat([[1494, 632], [1508, 631], [1511, 638], [1501, 642], [1492, 639]], '#0d1219'); f.flat(ell([1505, 634], 2.2, 1.5, 0, 6), '#fff'); f.stroke([[1474, 639], [1496, 626], [1524, 637]], 6.5, INK); f.stroke([[1474, 626], [1496, 612], [1526, 622]], 3.4, '#7d92a3', { op: 0.8 }); f.stroke([[1482, 654], [1502, 656], [1522, 646]], 3.4, '#0a0c12', { op: 0.8 });
    // blowhole plugged with ice; barnacles at the corner of the mouth
    rimeOn(f, BI, [1390, 510], [1700, 575], 18); f.flat([[1424, 512], [1444, 500], [1468, 498], [1482, 506], [1460, 516], [1436, 520]], '#0a0c12', { stroke: '#8fa9ba', sw: 2 }); needles(f, [[1430, 510], [1452, 503], [1476, 504]], 15, { gap: 1.6, sw: 3.4 }); Q.F2.reef(f, [[1436, 716], [1448, 726], [1424, 706], [1458, 714], [1440, 734], [1412, 716]], 11, -0.6); for (const [x, y, l] of [[1688, 636, 40], [1700, 626, 22]]) icicle(f, x, y, l, 8); }

  // ---- net torn out of a sailor's hands, hooked on a tooth
  f.bone('net'); Q.net(f, [1536, 838], [1650, 868], 7, 30, { sag: 0.05, dx: -3, w: 3.6, col: '#8c8f86', gone: (i, j) => j > 6 - Math.abs(i - 1.4) * 1.7 || (i === 2 && j === 3) });
  f.line([[1536, 838], [1530, 812], [1536, 796]], 6.4, INK); f.line([[1536, 838], [1530, 812], [1536, 796]], 3.8, '#8c8f86');

  // ---- rime down the back, and a broken iron behind the flipper
  f.bone('body'); rimeOn(f, BI, [1140, 555], [1370, 505], 17); rimeOn(f, BI, [540, 960], [880, 680], 19); for (const x of [470, 530, 600, 680, 750]) f.stroke([[x - 34, 1053], [x, 1046], [x + 32, 1054]], 5, x % 4 ? '#c8dce7' : '#5d7d95', { op: 0.9 });
  f.bone('harpoon'); { const h = [1120, 850], F = frame(h, -2.5, 1); f.flat(F([[-20, -16], [4, -20], [18, -3], [8, 16], [-14, 17]]), '#30131b', { op: 0.9 }); for (const l of [[[-6, 10], [-40, 30], [-90, 26]], [[-2, 12], [-34, 44], [-64, 48]]]) f.stroke(F(l), 8, '#4a1a1e', { op: 0.75 }); f.line(F([[0, 0], [70, 2]]), 15, INK); f.line(F([[0, 0], [70, 2]]), 10, T.iron[2]); f.line(F([[2, 3], [68, 5]]), 2.8, T.iron[0]); f.part(F([[60, -13], [96, -11, 1], [84, -2, 1], [104, 3, 1], [88, 8, 1], [92, 15, 1], [60, 15]]), { fill: T.oak[2], shadow: T.oak[4], light: T.oak[0], shade: 0.4, maxShade: 7, inkW: 2, inkHeavy: 3.6, hatch: false }); f.line(F([[62, -13], [66, 1], [63, 15]]), 9, INK); f.line(F([[62, -12], [66, 1], [63, 14]]), 5.4, '#9a9786'); }

  // ---- near flipper: a round paddle taking his weight, its edge spread on the ice
  f.bone('flipper_n');
  Q.fade(f, [1236, 868], [1268, 960], () => solid(f, [cap([[1240, 850], [1280, 950], [1350, 1016]], [82, 78, 48]), cap([[1340, 1006], [1410, 1042]], [50, 20]), ridge([[1290, 880], [1336, 960], [1410, 1024]], [14, 12, 8], 0.6), cut([[1226, 900], [1250, 980], [1310, 1040]], [10, 12, 8], 0.7)], BLK, { step: 4, soft: 22, th: [0.955, 0.8, 0.48, 0.16], hatch: 13, iw: 2, ih: 5.4, ro: { hl: 26, hw: 2.1 }, open: p => p[1] < 868, within: [(x, y) => 1064 - y], after: () => { for (let i = 0; i < 4; i++) f.stroke([[1240 + i * 22, 930 + i * 4], [1286 + i * 22, 1004 + i * 2], [1350 + i * 14, 1046 - i * 2]], 3.6, '#0a0c12', { op: 0.7 }); for (const l of [[[1262, 900], [1290, 950], [1320, 986]], [[1276, 892], [1304, 940], [1336, 976]]]) f.stroke(l, 4.6, '#93a4b1', { op: 0.7 }); } }));
  rind(f, [[1330, 900], [1362, 954], [1424, 1022]], 14); for (const [x, y, w, h] of [[1446, 1052, 34, 26], [1232, 1058, 28, 20]]) floe(f, [x, y], w, h, { sw: 2 });
  f.bone('root'); // the floe's broken lip, where he came over it
  return f;
}
module.exports = { orca, heroes: [{ key: 'ice_edge_orca', name: 'Ice-Edge Orca', tier: 'large', w: 1800, h: 1100, flip: true, build: orca }] };
