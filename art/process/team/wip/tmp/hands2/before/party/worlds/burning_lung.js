// World IV, ruler: THE BURNING LUNG, redrawn 2026-12-23. "The mine's first breath, grown into a toad the size of a chapel. Every breath it takes is
// fire." It was a box with a window in it; now it is a toad: a round back with its hump over the hips, the thigh folded up against the flank
// and the long foot run out under it, the arm set down in front, and all the front of it the sac, round as a boiler and lit from inside, its
// ribs and veins dark against the fire. The back has been the mine's roof: brimstone has grown there in a crust and spires, and the props and
// rails of the gallery it swelled into are still stuck in its hide, each in a wound that burns. The Tooth stands in its brow.
// Bones as before; the sac hangs on the jaw. Everything keeps clear of the canvas edge.
'use strict';
const N = require('./kit_pits2');
const { G, F3, K, E, INK, T, HOT, pal, SUL, CHAR, clipDraw, add, sub, mul, lerp, rot, mix, ell, norm, smooth } = N;
const GY = 1570;
const HIDE = pal('#66573a', { d: '#3b3021', dd: '#1a1510', l: '#9d8a5c' }), WOOD = { c: '#5a432c', d: '#33261a', dd: '#19120d', l: '#94744a' };
function burningLung() {
  const f = G.big(new N.Fig(K.foeBase(430, { groundY: GY, grimeY: null, inkW: 3, inkHeavy: 7.5, wobble: 3, shadowTint: '#1e1812', mud: '#241c12' })), 2.1);
  f.joint('body', [600, 900]).joint('head', [960, 640], 'body').joint('jaw', [985, 880], 'head').joint('sac', [1200, 860], 'jaw').joint('eye', [1290, 320], 'head');
  f.joint('arm_n_1', [830, 960], 'body').joint('arm_n_2', [690, 1240], 'arm_n_1').joint('arm_n_3', [850, 1450], 'arm_n_2').joint('arm_f', [1330, 1300], 'body').joint('haunch', [300, 1050], 'body');
  G.heavy(f, 2, () => draw(f)); return f;
}
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op }), L = f.L, H = HIDE;
  const look = (o = {}) => Object.assign({ fill: H.c, shadow: H.d, light: H.l, shade: 0.26, maxShade: 46, tex: T(f, 'mottle'), texOp: 0.3, inkW: 1.6, inkHeavy: 3.6, hi: 0 }, o);
  // a wart: a dome with a flat top and a foot in shadow; the big ones have a dry split across them
  const wart = (x, y, r, c = H) => { const a = (f.r() - 0.5) * 0.6, X = (u, v) => add([x, y], rot([u * r, v * r], a)); FL([X(-1.24, 0.1), X(-0.8, 0.86), X(0.2, 1.1), X(1.16, 0.7), X(1.2, 0)], c.dd, 0.6); f.flat([X(-1, 0.1), X(-0.76, -0.56), X(-0.1, -0.84), X(0.68, -0.66), X(1, 0), X(0.7, 0.6), X(-0.1, 0.78), X(-0.8, 0.6)], c.c, { stroke: INK, sw: Math.max(0.7, r * 0.045) }); FL([X(-0.96, 0.14), X(-0.4, 0.2), X(0.3, 0.38), X(0.94, 0.2), X(0.6, 0.62), X(-0.1, 0.76), X(-0.76, 0.6)], c.d, 0.85); FL([X(-0.2, -0.6), X(0.44, -0.62), X(0.74, -0.2), X(0.2, -0.08), X(-0.26, -0.24)], c.l, 0.8); if (r > 13) { f.line([X(-0.3, -0.3), X(0.0, -0.08), X(0.1, 0.24)], 1, c.dd, { op: 0.8 }); f.line([X(0.2, -0.64), X(0.6, -0.42)], 1, '#d8c890', { op: 0.8 }); } };
  const warts = (region, d, r0, r1, keep) => { for (const p of G.strew(f, region, d, q => q[1], keep)) wart(p[0], p[1], r0 + (r1 - r0) * Math.pow(f.r(), 2)); };
  // the hide's own grain: short bowed ticks and pores between the warts, thicker where the skin turns under
  const grain = (region, d, a, op = 0.42) => { for (const p of G.strew(f, region, d)) { const s = 5 + f.r() * 9, t = a(p) + (f.r() - 0.5) * 0.9, q = f.r(); if (q < 0.7) f.stroke([add(p, rot([-s, -s * 0.16], t)), add(p, rot([0, s * 0.22], t)), add(p, rot([s, -s * 0.1], t))], 1.3, q < 0.5 ? H.dd : H.l, { op: q < 0.5 ? op : op * 0.8 }); else f.flat(ell(p, 2.6 + f.r() * 2.4, 2 + f.r() * 1.6, t, 6), q < 0.86 ? H.dd : H.l, { op: op * 1.1 }); } };
  const crease = (l, w = 8, op = 0.75) => { f.stroke(l, w, H.dd, { op }); f.stroke(l.map(q => add(q, [w * 0.5, w * 1.1])), w * 0.6, H.l, { op: 0.4 }); };
  // a wound that something stands in: hide split back from it in petals, fire in the split
  const wound = (p, a, r) => { const X = (u, v) => add(p, rot([u * r, v * r], a)); f.flat([X(0.5, -1.5), X(0.1, -0.8), X(-0.5, -1.2), X(-0.6, -0.4), X(-1.3, 0.1), X(-0.6, 0.5), X(-0.6, 1.2), X(0.0, 0.9), X(0.5, 1.5), X(0.7, 0.4), X(0.7, -0.4)].map(q => [...q, 1]), '#170d09', { stroke: INK, sw: 1.6 }); f.flat([X(0.3, -0.9), X(-0.3, -0.7), X(-0.5, 0), X(-0.3, 0.8), X(0.3, 0.9), X(0.4, 0)], HOT.deep); f.flat([X(0.3, -0.6), X(-0.16, -0.4), X(-0.3, 0.1), X(-0.1, 0.5), X(0.3, 0.6)], HOT.mid); };
  const prop = (p, a, len, w, o = {}) => { wound(p, a, w * 0.62); G.burnTree(f, add(p, rot([-w * 0.5, w * 0.3], a)), a + Math.PI + 0.5, w * 2.1, 5); G.burnTree(f, add(p, rot([-w * 0.4, -w * 0.4], a)), a + Math.PI - 0.6, w * 1.5, 4);
    const X = (u, v) => add(p, rot([u, v * w / 2], a)), pts = [X(-6, -1), X(len * 0.5, -1.04), X(len * 0.86, -1), [...X(len * 1.02, -0.8), 1], [...X(len * 0.9, -0.42), 1], [...X(len * 1.08, -0.1), 1], [...X(len * 0.93, 0.24), 1], [...X(len * 1.0, 0.66), 1], X(len * 0.82, 0.98), X(len * 0.4, 1.03), X(-6, 1)];
    const d = f.part(pts, { fill: WOOD.c, light: WOOD.l, shadow: WOOD.dd, shade: 0.42, maxShade: 14, tex: T(f, 'wood'), texOp: 0.6, inkW: 1.7, inkHeavy: 3.8 }); clipDraw(f, d, () => { for (let i = 0; i < 9; i++) { const v = -0.85 + i * 0.21, s = len * f.r() * 0.4; f.line([X(s, v), X(s + len * 0.25, v + 0.04), X(s + len * 0.55, v - 0.03)], 1.1, i % 3 ? WOOD.dd : WOOD.l, { op: 0.7 }); } FL([X(-10, -1.3), X(len * 0.22, -1.3), X(len * 0.12, 0), X(len * 0.2, 1.3), X(-10, 1.3)], '#120a08', 0.6); FL([[...X(-6, -1), 1], [...X(len * 0.05, -1), 1], X(len * 0.02, -0.4), [...X(len * 0.07, 0), 1], X(len * 0.02, 0.5), [...X(len * 0.045, 1), 1], [...X(-6, 1), 1]], HOT.mid, 0.8); });
    if (o.band) for (const t of o.band) { const q = [X(len * t, -1.12), X(len * t + 7, 0), X(len * t, 1.12)]; f.line(q, 9, INK); f.line(q, 6, G.P.iron.c); f.line(q.map(z => add(z, mul(L, 1.6))), 1.4, G.P.iron.h, { op: 0.6 }); } };

  f.bone('root'); N.shadow(f, 800, GY - 8, 740, 20);
  // ================= the far hand, seen past the sac
  f.bone('arm_f'); f.part([[1360, 1430], [1450, 1420], [1500, 1470], [1500, 1530], [1430, 1556], [1360, 1540]], look({ fill: H.d, light: H.c, maxShade: 16 })); for (const J of [[[1450, 1476], [1516, 1470], [1560, 1500], [1572, 1546]], [[1440, 1500], [1490, 1508], [1520, 1530], [1530, 1554]], [[1410, 1520], [1440, 1540], [1462, 1552], [1474, 1560]]]) { N.digit(f, J, 46, 32, H.d, {}); f.flat(ell(add(J[3], [0, -2]), 19, 14, 0.4, 10), mix(H.d, H.c, 0.5), { stroke: INK, sw: 1.5 }); }

  // ================= the great back
  f.bone('body');
  const B0 = [[1230, 420], [1120, 312], [990, 240], [850, 196], [690, 182], [540, 204], [400, 272], [282, 384], [190, 528], [124, 700], [84, 890], [66, 1080], [70, 1270], [92, 1430], [128, 1556, 1], [900, 1560, 1], [1030, 1420], [1100, 1120], [1140, 820], [1200, 600]];
  const bd = f.part(B0, look({ shade: 0.2, maxShade: 60, inkHeavy: 4.4 }));
  clipDraw(f, bd, () => {
    // three big planes: the lit slope of the back, the flank turning under, the belly's dark
    FL([[1200, 420], [1000, 280], [700, 210], [520, 240], [380, 330], [420, 470], [640, 420], [860, 440], [1040, 520], [1160, 640]], H.l, 0.28);
    FL([[60, 760], [230, 700], [330, 820], [520, 780], [700, 860], [860, 820], [1000, 900], [1140, 860], [1140, 1600], [60, 1600]], H.d, 0.72); FL([[60, 1100], [300, 1000], [700, 1040], [820, 1180], [1040, 1100], [1100, 1600], [60, 1600]], H.dd, 0.66);
    FL([[1140, 700], [980, 880], [900, 1080], [900, 1320], [1060, 1440], [1140, 1000]], HOT.deep, 0.42); FL([[1140, 820], [1010, 960], [950, 1120], [960, 1300], [1080, 1300]], HOT.mid, 0.3);   // the sac's light on it
    for (const l of [[[1010, 330], [950, 470], [930, 640], [960, 800]], [[930, 300], [860, 470], [830, 660], [860, 840]], [[850, 520], [780, 640], [760, 780], [790, 900]]]) crease(l, 11);
    for (const l of [[[720, 940], [640, 860], [500, 780], [360, 770]], [[760, 1060], [720, 960], [640, 900]], [[190, 620], [230, 740], [220, 860]]]) crease(l, 9, 0.65);
    grain([[150, 620], [420, 560], [760, 440], [1000, 340], [1120, 420], [960, 900], [700, 960], [120, 1000]], 27, p => Math.atan2(p[1] - 1000, p[0] - 600) + 1.57);
    warts([[150, 620], [420, 620], [760, 560], [960, 520], [1000, 860], [800, 960], [420, 800], [130, 900]], 62, 7, 26, () => 0.72);
  });
  // brimstone: a crust broken in plates over the hump, fire down in the cracks where the props went in
  const cr = [[1010, 262], [860, 210], [690, 192], [540, 214], [404, 280], [288, 392], [198, 534], [140, 690], [186, 720], [232, 640], [300, 648], [340, 560], [430, 560], [476, 470], [560, 492], [640, 400], [730, 430], [800, 356], [880, 372], [930, 310]];
  FL(cr.map(([x, y]) => [x + 8, y + 26]), H.dd, 0.6); G.crust(f, cr, { col: SUL, size: 36, gap: 3, gapHot: 11, thin: 0.3, ink: 1.4, edge: false, bed: '#3a2a10', heat: p => 0.8 * Math.max(0, 1 - G.dline(p, [[720, 440], [600, 380], [500, 420], [360, 560], [250, 620]]) / 60), lit: p => (430 - p[1]) / 260 + (p[0] - 500) / 1400 });
  f.stroke([[1016, 258], [860, 206], [690, 188], [540, 210], [402, 276], [286, 388], [194, 532], [136, 694]], 6.5, INK);
  for (const [x, y, a, s, n] of [[880, 220, -1.3, 100, 5], [330, 344, -2.1, 120, 6], [170, 600, -2.8, 80, 5], [470, 232, -1.85, 150, 6], [650, 196, -1.5, 176, 7]]) N.druse(f, [x, y], a, s, n, { ink: 1.5 });
  for (const [x, y, a, s] of [[790, 366, -1.0, 60], [470, 480, -1.9, 56], [300, 640, -2.3, 54]]) N.druse(f, [x, y], a, s, 4, { ink: 1.3 });
  // what is left of the gallery
  prop([770, 520], -1.76, 392, 66, { band: [0.62] }); prop([560, 560], -2.12, 330, 74, { band: [0.5, 0.58] }); prop([300, 790], -2.62, 240, 58);
  { const rl = [[700, 800], [600, 720], [470, 700], [340, 640], [260, 520]].map(q => add(q, [-34, 30])); wound(rl[0], 0.7, 40); G.burnTree(f, add(rl[0], [16, 18]), 0.9, 110, 5); f.line(rl, 26, INK); f.line(rl, 21, G.P.iron.d); f.line(rl.map(q => add(q, [3, -6])), 8, G.P.iron.c); f.line(rl.map(q => add(q, [4, -9])), 2.2, G.P.iron.h, { op: 0.7 }); f.line(rl.map(q => add(q, [-2, 5])), 3, G.P.iron.dd); for (const t of [0.42, 0.75]) { const q = N.at(N.spline(rl), t), sl = [[-22, -34, 1], [20, -40, 1], [24, 34, 1], [-18, 42, 1]].map(z => [...add(q, rot(z.slice(0, 2), 0.35)), 1]); f.part(sl, { fill: WOOD.c, light: WOOD.l, shadow: WOOD.dd, shade: 0.4, tex: T(f, 'wood'), texOp: 0.6, inkW: 1.6, inkHeavy: 3, maxShade: 9 }); G.rivets(f, [q], 6, G.P.iron); } }

  // ================= the hind leg: the thigh folded up against the flank, the shin doubled under it, the long foot run out along the floor
  f.bone('haunch');
  { const toes = [[[560, 1500], [700, 1530], [860, 1548]], [[540, 1520], [660, 1548], [770, 1558]], [[500, 1530], [600, 1556], [680, 1560]], [[460, 1536], [530, 1558], [590, 1562]]];
    f.part([[170, 1480], [300, 1440], [460, 1456], [600, 1490], [720, 1516], [830, 1540], [760, 1552], [640, 1560], [420, 1564], [220, 1566], [150, 1540]], look({ fill: H.d, light: H.c, maxShade: 18 }));
    for (const [i, t] of toes.entries()) { N.digit(f, t.map(q => q), 52 - i * 4, 34 - i * 2, H.c, {}); const e = t[2]; FL([add(e, [-12, -14]), add(e, [12, -12]), add(e, [20, 0]), add(e, [0, 4])], H.l, 0.6); }
    const shin = [[690, 1190], [702, 1290], [640, 1370], [520, 1420], [380, 1470], [260, 1520], [170, 1520], [150, 1450], [220, 1390], [380, 1330], [520, 1270], [600, 1200]]; const d0 = f.part(shin, look({ shade: 0.4, maxShade: 40 })); clipDraw(f, d0, () => { FL([[140, 1470], [380, 1410], [620, 1330], [720, 1230], [740, 1420], [300, 1560], [140, 1560]], H.dd, 0.55); warts(shin, 54, 6, 15, () => 0.6); });
    const th = [[120, 1080], [180, 930], [290, 838], [420, 806], [550, 836], [650, 920], [710, 1030], [724, 1150], [690, 1260], [610, 1330], [480, 1372], [330, 1420], [190, 1440], [110, 1370], [86, 1230]]; const d = f.part(th, look({ shade: 0.26, maxShade: 64, inkHeavy: 4 }));
    clipDraw(f, d, () => { FL([[330, 850], [460, 828], [600, 900], [680, 1020], [600, 1060], [470, 980], [330, 960]], H.l, 0.32); FL([[80, 1180], [260, 1230], [430, 1220], [580, 1170], [740, 1090], [740, 1300], [500, 1420], [150, 1470], [70, 1400]], H.d, 0.7); FL([[80, 1310], [300, 1340], [500, 1310], [700, 1220], [700, 1330], [440, 1420], [120, 1470]], H.dd, 0.6); FL([[640, 920], [730, 1040], [740, 1180], [700, 1200], [690, 1050]], HOT.deep, 0.45);
      crease([[600, 880], [640, 1010], [630, 1130], [570, 1220]], 9); crease([[180, 960], [260, 1060], [270, 1180]], 9, 0.6); grain([[130, 1060], [300, 840], [540, 840], [710, 1040], [700, 1240], [440, 1370], [130, 1380]], 27, p => Math.atan2(p[1] - 1130, p[0] - 420) + 1.57); warts([[160, 1000], [330, 870], [560, 880], [650, 1040], [560, 1180], [330, 1240], [140, 1200]], 58, 8, 27, () => 0.78); });
    G.burnTree(f, [420, 990], 0.5, 90, 5); G.burnTree(f, [416, 992], 3.4, 74, 4.4); N.druse(f, [250, 880], -2.0, 58, 5, { ink: 1.3 }); N.grit(f, [470, 1376], 36, 9); N.druse(f, [150, 1424], 2.5, 44, 4, { ink: 1.2 }); }

  // ================= the sac: skin drawn thin over a furnace. Every ring of light has an edge; ribs behind the skin, veins in it
  f.bone('head'); FL([[956, 862], [1120, 826], [1300, 796], [1440, 768], [1528, 738], [1524, 800], [1400, 846], [1200, 884], [980, 908]], '#1c0f0d');   // the inside of the mouth, seen when the jaw drops
  f.bone('sac');
  const S = [[1480, 812], [1548, 900], [1580, 1040], [1578, 1200], [1544, 1350], [1470, 1470], [1350, 1546], [1200, 1566], [1050, 1548], [930, 1480], [856, 1370], [832, 1220], [850, 1070], [912, 950], [1010, 876], [1240, 850]], C = [1240, 1260];
  const ring = (k, j, s) => S.map(([x, y], i) => add(lerp(C, [x, y], k), [Math.sin(i * 2.1 + s) * j, Math.cos(i * 1.7 + s) * j]));
  const sd = f.part(S, { fill: '#7e3414', light: '#a84e1c', shadow: '#4a1c10', shade: 0.16, maxShade: 30, hatch: false, tex: null, inkW: 2, inkHeavy: 4.4, hi: 0 });
  const vein = (p, a, l, w, d = 0) => { if (d > 3 || l < 16) return; const m = add(p, rot([l * 0.5, (f.r() - 0.5) * l * 0.36], a)), q = add(p, rot([l, 0], a)); f.stroke([p, m, q], w, '#5a1a0e', { op: 0.8, taper: d > 1 ? 'end' : undefined }); vein(q, a + (f.r() - 0.5) * 0.5, l * 0.78, w * 0.74, d + 1); if (f.r() < 0.85) vein(m, a + (f.r() < 0.5 ? 1 : -1) * (0.5 + f.r() * 0.5), l * 0.6, w * 0.6, d + 1); };
  clipDraw(f, sd, () => {
    FL(ring(0.9, 10, 0), '#a84a18'); FL(ring(0.76, 14, 1), '#cf6e22'); FL(ring(0.6, 16, 2), '#e89434'); FL(ring(0.42, 16, 3), '#f6b858'); FL(ring(0.25, 12, 4), '#fdd98c'); FL(ring(0.12, 8, 5), '#fff3cf');
    // the ribs: a cage hung from the spine, foreshortened toward us, each bar thick at the back and thin at its free end
    for (let i = 0; i < 6; i++) { const y = 960 + i * 96, x = 850 - Math.sin(i * 0.6) * 14, r = [[x, y - 30], [x + 150, y - 66 + i * 6], [x + 320, y - 40 + i * 10], [x + 470 - i * 14, y + 40 + i * 6], [x + 560 - i * 34, y + 130 - i * 6]]; f.stroke(r, 27 - i * 1.4, '#6a2410', { op: 0.62, taper: 'end' }); f.stroke(r.map(q => add(q, [2, -9])), 6, '#ffc870', { op: 0.36, taper: 'end' }); }
    // skin gathered where it leaves the jaw
    for (let i = 0; i < 12; i++) { const t = i / 11, p = [1000 + t * 470, 880 - t * 40 + Math.sin(t * 3) * 8], a = Math.PI * (0.72 - t * 0.5), l = 100 + 70 * Math.sin(i * 2.3 + 1); f.stroke([p, add(p, rot([l * 0.5, 6], a)), add(p, rot([l, 0], a))], 17, '#4a180e', { op: 0.72, taper: 'end' }); f.stroke([add(p, [14, 0]), add(p, add([14, 0], rot([l * 0.7, 4], a)))], 6, '#e08a3a', { op: 0.5, taper: 'end' }); }
    vein([900, 1010], 0.9, 120, 7); vein([1060, 890], 1.5, 130, 7); vein([1450, 850], 1.9, 120, 7); vein([1570, 1120], 2.8, 110, 6); vein([880, 1420], -0.5, 110, 6); vein([1330, 1550], -1.3, 90, 5);
    FL([[1000, 1500], [1180, 1536], [1360, 1512], [1480, 1430], [1500, 1600], [900, 1600], [860, 1400]], '#3a120c', 0.42);
    // forty years of soot: it lies in the pleats, comes down from the lip in runs and cakes at the bottom, thick enough to have cracked; clean only where the skin is stretched tightest
    const soot = (q, op) => FL(q, '#170d0b', op); soot([[826, 1180], [880, 1200], [930, 1290], [1010, 1380], [1120, 1440], [1230, 1462], [1330, 1450], [1400, 1470], [1350, 1580], [1000, 1590], [820, 1420]], 0.42); soot([[830, 1300], [900, 1360], [960, 1450], [1080, 1510], [1190, 1522], [1290, 1512], [1330, 1590], [900, 1590]], 0.5);
    for (const [x, y, l, w] of [[1040, 876, 250, 30], [1130, 862, 170, 22], [1218, 850, 300, 26], [1322, 836, 150, 24], [1404, 824, 230, 20], [1470, 806, 120, 18]]) { f.stroke([[x, y], [x - 12, y + l * 0.4], [x - 4, y + l * 0.7], [x - 16, y + l]], w, '#1c0f0c', { op: 0.42, taper: 'end' }); f.stroke([[x + w * 0.5, y + 8], [x + w * 0.4 - 8, y + l * 0.4], [x + w * 0.2, y + l * 0.66]], 3, '#1c0f0c', { op: 0.6, taper: 'end' }); }
    for (let i = 0; i < 150; i++) { const a = f.r() * 6.283, k = 0.55 + 0.45 * Math.sqrt(f.r()), q = add(C, [Math.cos(a) * 370 * k, Math.sin(a) * 350 * k]); FL(ell(q, 2 + f.r() * 7, 1.6 + f.r() * 4, f.r() * 3, 6), '#1c0f0c', 0.5); }
    vein([1180, 1546], -1.7, 150, 9); vein([1000, 1470], -1.0, 130, 8); vein([850, 1180], 0.2, 130, 8); vein([1560, 1290], 3.3, 130, 8); vein([1250, 862], 1.3, 140, 8);
    // the wet of it
    FL([[1484, 912], [1520, 980], [1536, 1080], [1530, 1160], [1512, 1090], [1494, 1000], [1466, 930]], '#ffeec0', 0.85); FL([[1526, 1190], [1532, 1200], [1524, 1250], [1514, 1240]], '#ffeec0', 0.7); FL([[930, 1010], [990, 960], [980, 990], [936, 1060]], '#ffd890', 0.4); });
  for (const [x, y, r] of [[1060, 1552, 13], [1150, 1560, 9], [1290, 1558, 12], [1390, 1540, 9], [1010, 1530, 9]]) N.lump(f, x, y, r, 0, SUL);

  // ================= the lower jaw: a lip of hide the sac hangs from
  f.bone('jaw'); { const J = [[1530, 742], [1534, 784], [1500, 826], [1400, 858], [1250, 880], [1110, 902], [1010, 924], [950, 910], [930, 872], [980, 858], [1120, 842], [1300, 812], [1440, 784]], d = f.part(J, look({ shade: 0.42, maxShade: 22, inkHeavy: 4 })); clipDraw(f, d, () => { FL([[940, 884], [1120, 866], [1320, 836], [1530, 790], [1530, 860], [1200, 920], [950, 940]], H.dd, 0.55); FL([[1000, 912], [1200, 878], [1400, 848], [1500, 820], [1500, 850], [1200, 910], [1000, 936]], HOT.deep, 0.6); for (let i = 0; i < 22; i++) { const x = 990 + i * 24; f.line([[x, 868 - (x - 990) * 0.13], [x + 3, 882 - (x - 990) * 0.13]], 1.4, H.dd, { op: 0.7 }); } });
    for (const [x, y, s] of [[1120, 896, 30], [1290, 874, 34], [1440, 842, 26], [1030, 916, 24]]) N.druse(f, [x, y], 1.5 + (f.r() - 0.5) * 0.4, s, 4, { ink: 1.1 }); }

  // ================= the head: broad and flat-snouted, the eye a dome on top of it, the parotid swollen behind
  f.bone('head');
  { const HD = [[936, 560], [984, 456], [1056, 380], [1130, 340], [1184, 300], [1218, 234], [1290, 208], [1366, 236], [1396, 310], [1432, 388], [1484, 490], [1524, 600], [1544, 700], [1534, 746], [1440, 784], [1300, 812], [1120, 842], [980, 860], [916, 846], [890, 760], [900, 650]];
    f.flat([[880, 660], [900, 560], [960, 470], [930, 640], [930, 800], [960, 880], [900, 880], [860, 780]], H.dd, { op: 0.7 });
    const d = f.part(HD, look({ shade: 0.2, maxShade: 50, inkHeavy: 4.2 }));
    clipDraw(f, d, () => { FL([[1140, 350], [1200, 380], [1300, 420], [1400, 400], [1480, 520], [1520, 640], [1420, 620], [1280, 560], [1100, 520], [1010, 480]], H.l, 0.34); FL([[880, 720], [1040, 690], [1200, 710], [1380, 700], [1550, 690], [1550, 860], [880, 900]], H.d, 0.7); FL([[880, 800], [1080, 770], [1300, 756], [1540, 720], [1540, 860], [880, 900]], H.dd, 0.5);
      crease([[1390, 330], [1420, 440], [1490, 560]], 9, 0.5); crease([[1180, 470], [1260, 500], [1360, 486]], 9, 0.7); crease([[1060, 640], [1200, 690], [1380, 680]], 8, 0.6); f.stroke([[990, 838], [1120, 818], [1300, 788], [1440, 760], [1530, 726]], 9, H.l, { op: 0.5 });
      grain([[960, 520], [1140, 360], [1340, 420], [1500, 540], [1530, 720], [1300, 800], [930, 840], [910, 680]], 25, p => 0.1 + (p[0] - 1200) / 900);
      // the parotid: a long swelling back of the eye, pitted, weeping yellow
      const pg = [[950, 560], [1010, 480], [1100, 452], [1170, 480], [1180, 540], [1130, 600], [1040, 640], [960, 640]]; f.flat(pg.map(q => add(q, [4, 16])), H.dd, { op: 0.7 }); f.flat(pg, mix(H.c, SUL.c, 0.3), { stroke: INK, sw: 1.5 }); FL([[950, 600], [1040, 596], [1130, 550], [1180, 530], [1130, 610], [1040, 644], [960, 642]], H.d, 0.8); FL([[1000, 510], [1090, 466], [1150, 484], [1080, 510], [1010, 540]], SUL.l, 0.5); for (const [x, y] of [[1000, 570], [1040, 536], [1090, 510], [1134, 520], [1064, 574], [1110, 556], [1020, 606]]) f.stroke([[x - 5, y - 3], [x, y + 3], [x + 6, y - 1]], 5, '#2a1c0e', { op: 0.9 });
      warts([[1190, 520], [1420, 560], [1500, 680], [1300, 700], [1060, 700], [930, 700], [1100, 640]], 48, 6, 17, () => 0.7); });
    f.flat([[1478, 588], [1496, 580], [1510, 592], [1502, 606], [1486, 604]], '#140c08'); f.stroke([[1470, 582], [1494, 570], [1516, 588]], 6, H.l, { op: 0.7 });
    for (const [p, a, l] of [[[1330, 600], 2.3, 84], [[1200, 760], 3.0, 70]]) G.burnTree(f, p, a, l, 5);
    // fire getting out along the lip and at the corner of the mouth
    f.flat([[940, 866], [1010, 846], [1130, 830], [1260, 812], [1360, 796], [1250, 824], [1120, 850], [1010, 876], [950, 890]], HOT.mid); f.flat([[950, 868], [1010, 854], [1120, 838], [1220, 822], [1110, 848], [1010, 868], [958, 880]], HOT.white);
    const fl = (p, a, l, w, c) => { const X = (u, v) => add(p, rot([u * l, v * w], a)); f.flat([X(0, -0.5), X(0.3, -0.7), X(0.6, -0.34), [...X(1, -0.5), 1], X(0.72, 0.1), X(0.4, 0.5), X(0, 0.5)], c, {}); };
    for (const [a, l, w] of [[-2.5, 190, 74], [-2.95, 220, 66], [-2.05, 130, 60]]) { fl([972, 872], a, l * 1.06, w * 1.24, '#8a3010'); } for (const [a, l, w] of [[-2.5, 170, 62], [-2.95, 200, 54], [-2.05, 116, 48]]) fl([974, 872], a, l, w, HOT.mid); for (const [a, l, w] of [[-2.52, 116, 40], [-2.93, 140, 36], [-2.08, 74, 32]]) fl([976, 871], a, l, w, HOT.hot); for (const [a, l, w] of [[-2.55, 60, 24], [-2.9, 72, 22]]) fl([978, 870], a, l, w, HOT.white); G.sparks(f, [900, 800], -2.4, 1.1, 14, 60, 210, 1.8);
    N.druse(f, [1196, 268], -2.1, 46, 4, { ink: 1.2 }); N.druse(f, [1010, 424], -2.0, 54, 5, { ink: 1.2 }); N.druse(f, [1480, 480], -0.5, 36, 4, { ink: 1.1 }); }
  // the eye: gold, the pupil a level slot, the lid let down over half of it
  f.bone('eye'); { const c = [1294, 326], X = (x, y) => add(c, [x, y]); f.flat([X(-92, 16), X(-64, -40), X(0, -66), X(66, -44), X(90, 8), X(60, 52), X(0, 66), X(-64, 52)], H.dd, { stroke: INK, sw: 1.6 });
    const bl = [X(-66, 8), X(-34, -22), X(10, -28), X(52, -10), X(70, 14), X(40, 40), X(-6, 46), X(-46, 34)]; f.flat(bl, '#c08a24', { stroke: INK, sw: 2.2 }); clipDraw(f, smooth(bl, true), () => { FL([X(-70, 0), X(0, -10), X(76, 4), X(70, -40), X(-70, -40)], '#5e3c10', 0.8); FL([X(-20, 22), X(40, 16), X(60, 30), X(0, 46)], '#f0cc60', 0.9); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; f.line([X(6 + Math.cos(a) * 26, 12 + Math.sin(a) * 13), X(6 + Math.cos(a) * 56, 12 + Math.sin(a) * 34)], 1, i % 2 ? '#5e3c10' : '#f6dc84', { op: 0.7 }); } FL([X(-30, 12), X(-12, 2), X(24, 2), X(42, 12), X(24, 22), X(-12, 22)], '#0e0806'); });
    const lid = [X(-86, 14), X(-70, -36), X(-10, -66), X(56, -50), X(88, 2), X(74, 14), X(40, -2), X(0, -6), X(-44, 2), X(-66, 14)], d = f.part(lid, look({ shade: 0.24, maxShade: 14, inkW: 1.7, inkHeavy: 3.4 })); clipDraw(f, d, () => { FL([X(-10, -60), X(50, -48), X(74, -14), X(30, -26), X(-10, -30)], H.l, 0.6); crease([X(-70, -8), X(-10, -32), X(66, -14)], 5, 0.7); }); f.stroke([X(-68, 12), X(-44, 1), X(0, -7), X(40, -3), X(74, 13)], 6, INK);
    f.part([X(-80, 20), X(-46, 36), X(-4, 48), X(42, 42), X(78, 18), X(70, 48), X(10, 72), X(-50, 60)], look({ shade: 0.4, maxShade: 9, inkW: 1.4, inkHeavy: 2.6 })); f.flat(ell(X(30, 2), 6, 4.4, 0.2, 8), '#fff4d0'); }
  // the Tooth: a shard of pale stone, the hide split back round its root
  f.bone('head'); { const p = [1418, 366], a = -0.98, X = (u, v) => add(p, rot([u, v], a)); f.flat([X(-26, -56), X(10, -40), X(30, -54), X(26, -26), X(46, 0), X(26, 28), X(32, 58), X(6, 42), X(-28, 54), X(-34, 0)].map(q => [...q, 1]), '#1a0f0b', { stroke: INK, sw: 1.8 }); f.flat([X(-10, -36), X(20, -26), X(26, 0), X(20, 28), X(-12, 34)], HOT.deep, { op: 0.9 });
    const tl = [X(-4, -30), X(70, -27), X(150, -14), [...X(226, 4), 1], X(150, 18), X(80, 27), X(-4, 31)]; const d = f.part(tl, { fill: '#c9c2b2', light: '#f4efe2', shadow: '#6e685e', shade: 0.3, maxShade: 12, inkW: 1.8, inkHeavy: 3.6, tex: T(f, 'mottle'), texOp: 0.2 }); clipDraw(f, d, () => { FL([X(-6, 2), X(80, 0), X(160, 4), X(226, 4), X(150, 24), X(80, 32), X(-6, 36)].map(q => [...q, 1]), '#8b8478', 0.8); FL([X(-6, 18), X(80, 16), X(140, 15), X(80, 34), X(-6, 38)].map(q => [...q, 1]), '#4e4840', 0.6); f.line([X(0, 2), X(80, 0), X(160, 4), X(224, 4)], 1.3, '#4e4840', { straight: true }); for (const u of [40, 96, 128]) f.line([X(u, -26), X(u + 14, -8), X(u + 8, 4)], 1, '#6e685e', { op: 0.8, straight: true }); FL([X(-8, -34), X(26, -32), X(14, 0), X(28, 32), X(-8, 36)], '#5a2a16', 0.6); }); for (const [q, r] of [[X(4, -44), 13], [X(10, 44), 14], [X(-20, 20), 12]]) wart(q[0], q[1], r); }

  // ================= the near arm, set down before the sac, the hand turned in, four blunt fingers spread on the floor
  { const SN = [826, 980], EN = [706, 1240], WN = [868, 1452];
    F3.limb2(f, SN, EN, WN, [250, 206, 150, 168, 112], H, ['arm_n_1', 'arm_n_2'], {});
    f.bone('arm_n_1'); for (const [x, y, r] of [[800, 950, 24], [850, 1000, 17], [760, 1050, 22], [820, 1080, 14], [740, 1120, 16], [790, 1140, 11], [872, 940, 13]]) wart(x, y, r); f.flat([[900, 930], [940, 1010], [900, 1080], [820, 1190], [800, 1180], [870, 1060]], HOT.deep, { op: 0.42 });
    f.bone('arm_n_2'); for (const [x, y, r] of [[720, 1270, 20], [770, 1330, 15], [740, 1210, 13], [800, 1390, 12]]) wart(x, y, r); G.burnTree(f, [700, 1290], 1.1, 70, 4.4); f.flat([[850, 1300], [900, 1400], [910, 1450], [880, 1440], [840, 1360]], HOT.mid, { op: 0.36 });
    f.bone('arm_n_3'); const h = [[[960, 1480], [1060, 1490], [1150, 1530]], [[940, 1500], [1020, 1530], [1090, 1552]], [[900, 1510], [950, 1548], [1000, 1558]], [[850, 1510], [866, 1550], [880, 1562]]]; f.flat([[800, 1540], [1180, 1530], [1170, 1566], [800, 1568]], '#0e0a08', { op: 0.4 });
    for (const [i, t] of h.entries()) { N.digit(f, [t[0], lerp(t[0], t[1], 0.6), t[1], t[2]], 54 - i * 3, 38, H.c, {}); const e = t[2]; f.flat(ell(add(e, [2, -3]), 23, 17, 0.2, 10), H.c, { stroke: INK, sw: 1.6 }); FL([add(e, [-8, -14]), add(e, [12, -12]), add(e, [18, -2]), add(e, [0, -4])], H.l, 0.7); }
    f.part([[790, 1440], [850, 1400], [930, 1420], [990, 1460], [980, 1510], [920, 1540], [840, 1540], [796, 1500]], look({ shade: 0.34, maxShade: 20 })); FL([[880, 1420], [940, 1440], [980, 1470], [920, 1470], [870, 1450]], H.l, 0.4); for (const [x, y, r] of [[850, 1450, 13], [900, 1480, 10], [840, 1500, 9], [946, 1490, 9]]) wart(x, y, r); }
  f.bone('body'); N.smoke(f, [600, 190], 120, 30, 2);
}
module.exports = { heroes: [{ key: 'burning_lung', name: 'The Burning Lung', tier: 'ruler', w: 1600, h: 1600, flip: true, build: burningLung }] };
