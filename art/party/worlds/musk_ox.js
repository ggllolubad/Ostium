// World VIII, the Musk Ox, redrawn (2026-12-22, night). "The hold yoked them to the ore sledges. The fire came up under the
// herd." A bull musk ox: all the weight before, a hump over the withers, the back falling away to a low croup, the head
// carried under it with the horn boss forward; short straight legs on broad cloven hooves. The guard hair hangs to the
// knee in hanks of every size, frozen into one another along the back and flank, ice clotted in the ends. Below, where it
// stood over the vent, the hair is burnt to stubs, and belly, legs and hooves are char with the fire showing between.
// The hold's gear is still on it: half a yoke, its bow round the neck, a snapped trace chain, a rope halter, a nose ring.
// Skeleton, facing right: near fore straight under the hump (elbow hidden in the coat, knee, cannon, fetlock), hock well
// back under the croup and pointing behind, the hind cannon upright.
// Same bones as before.
'use strict';
const Q = require('./kit_rime2');
const { E, INK, P, SFig, relief, clump, coat, furMass, glaze, split2, dense, clipDraw, edges, veil, lock, split, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
const GY = 1370, HOT = ['#8f7868', '#665247', '#43352f', '#281e1b', '#120c0b'];

function muskOx() {
  const f = new SFig(Q.base(823, 1400, { grimeY: 1290, inkW: 2.6, inkHeavy: 6, wobble: 2.4 }), [800, GY], 1); Q.texturesB(f);
  const Z = q => q.map(p => [p[0], p[1], 1]);
  const FR = ['#f3f7f7', '#cdd7db', '#98a6b0', '#5e6b79', '#343d49'], BR = ['#cfcac0', '#968e82', '#675f54', '#3f3932', '#211d19'], SD = ['#f4f1e6', '#d5cdb9', '#a79d88', '#6e6655', '#3e382e'], DK = ['#8a8279', '#5c554d', '#3e3832', '#26221e', '#141110'];
  const LG = { fn: { H: [1050, 900], K: [1066, 1158], A: [1062, 1286] }, ff: { H: [1190, 890], K: [1222, 1152], A: [1216, 1280] }, hn: { H: [330, 860], K: [262, 1140], A: [286, 1284] }, hf: { H: [470, 860], K: [430, 1132], A: [452, 1278] } };
  f.joint('spine_1', [420, 700]).joint('spine_2', [860, 640], 'spine_1').joint('neck', [1200, 600], 'spine_2').joint('head', [1316, 640], 'neck').joint('tail', [150, 540], 'spine_1').joint('yoke', [1236, 420], 'neck').joint('chain', [1206, 470], 'yoke').joint('trace', [190, 840], 'spine_1');
  for (const [k, L] of Object.entries(LG)) f.joint(`leg_${k}_1`, L.H, k[0] === 'f' ? 'spine_2' : 'spine_1').joint(`leg_${k}_2`, L.K, `leg_${k}_1`).joint(`leg_${k}_3`, L.A, `leg_${k}_2`);
  const RO = x => Object.assign({ step: 5, soft: 26, ph: 4, th: [0.92, 0.7, 0.4, 0.14], hatch: 13, hw: 2.8, hl: 32, noise: 0.05 }, x);

  // ---- a leg, burnt: forearm or gaskin, the joint, a short cannon, fetlock, pastern, two claws of the hoof
  const leg = (k, dk) => { const { H, K, A } = LG[k], hind = k[0] === 'h', T = HOT.map(c => mix(c, '#0a0706', dk)), u = norm(sub(H, K)), v = norm(sub(A, K)), x0 = A[0], hoofY = 1318;
    const o = hind ? [[K[0] + 160, 930], [K[0] + 128, 1010], [K[0] + 74, 1080], [K[0] + 46, 1132], [K[0] + 50, 1172], [x0 + 38, 1220], [x0 + 38, 1262], [x0 + 52, 1290], [x0 + 60, hoofY + 6], [x0 - 44, hoofY + 6], [x0 - 48, 1294], [x0 - 34, 1262], [x0 - 38, 1216], [K[0] - 34, 1176], [K[0] - 54, 1142], [K[0] - 50, 1112], [K[0] - 34, 1060], [K[0] - 40, 990], [K[0] - 30, 930]]
      : [[K[0] + 84, 930], [K[0] + 82, 1010], [K[0] + 62, 1090], [K[0] + 58, 1136], [K[0] + 60, 1174], [x0 + 42, 1212], [x0 + 36, 1258], [x0 + 52, 1290], [x0 + 60, hoofY + 6], [x0 - 48, hoofY + 6], [x0 - 52, 1292], [x0 - 34, 1256], [x0 - 36, 1212], [K[0] - 50, 1178], [K[0] - 52, 1140], [K[0] - 62, 1080], [K[0] - 84, 1000], [K[0] - 86, 930]];
    const M = [{ p: hind ? [[K[0] + 60, 920], [K[0] + 20, 1050], K] : [[K[0], 920], [K[0], 1040], K], r: hind ? [104, 76, 52] : [86, 74, 56], h: 1 }, { p: [K, [x0, 1220], [x0, 1262]], r: [52, 38, 36], h: 1 }, { p: [[x0 + 2, 1284], [x0 + 8, 1330]], r: [50, 56], h: 0.9 }, { c: add(K, hind ? [-26, -8] : [20, 6]), rx: 32, ry: 36, h: 26, add: true }, { p: [[x0 - 14, 1190], [x0 - 16, 1262]], r: [9, 9], h: 1, add: true }, { p: [[x0 + 6, 1184], [x0 + 6, 1262]], r: [8, 8], h: 0.8, add: true, k: -1 }];
    split(f, () => { const d = f.part(o, { fill: T[2], shade: 0.1, inkW: 0, hatch: false, cast: false, gritOp: 0.3 }); relief(f, d, E.bbox(o), M, T, RO({}));
      clipDraw(f, d, () => { for (let i = 0; i < 40; i++) { const p = [x0 - 90 + f.r() * 200, 940 + f.r() * 230]; f.stroke([p, add(p, [-3, 12]), add(p, [-8, 24 + f.r() * 12])], 4, f.r() < 0.3 ? '#8f7a68' : '#0c0807', { op: 0.8 }); }   // stubs of burnt hair on the forearm
        const X = (a, w, st = 22, g = true) => split2(f, a.map(([x, y]) => [y > 1190 ? x0 + x : K[0] + x, y]), w, g ? { glowOp: 0.3, step: st } : { glow: false, step: st });
        // each leg has broken its own way
        if (k === 'fn') { X([[34, 950], [2, 1024], [24, 1090], [-8, 1150], [14, 1210], [-4, 1286]], 12, 26); X([[24, 1090], [52, 1112]], 7, 18, false); }
        else if (k === 'hn') { X([[70, 960], [46, 1036], [60, 1092], [18, 1128]], 11); X([[18, 1128], [-34, 1140]], 7, 18, false); X([[20, 1228], [-12, 1262], [4, 1290]], 7, 16); }
        else if (k === 'ff') X([[-30, 1104], [12, 1136], [-6, 1172], [16, 1226]], 9);
        else { X([[30, 1010], [58, 1070], [30, 1112]], 9); X([[-24, 1160], [6, 1200], [-10, 1250]], 6, 16, false); } });
      edges(f, dense(o, 5), p => p[1] < 960 || p[1] > hoofY, 2.6, 6); }, [[`leg_${k}_1`, side(K, u, 54)], [`leg_${k}_2`, [side(K, v, 54), side(A, mul(v, -1), 38)]], [`leg_${k}_3`, side(A, v, 38)]]);
    f.bone(`leg_${k}_3`);
    for (const [dx, w, near] of [[34, 0.92, false], [-16, 1, true]]) { const c = [x0 + dx, hoofY], q = [[-46 * w, -4], [-20 * w, -16], [22 * w, -14], [44 * w, 0], [62 * w, 26], [70 * w, 50], [...[56 * w, 52], 1], [...[-46 * w, 52], 1], [-54 * w, 34]].map(p => { const r = add(c, p); return p[2] ? [...r, 1] : r; }), d = f.part(q, { fill: near ? '#2f2724' : '#211a18', shadow: '#0b0706', light: '#83746a', shade: 0.42, maxShade: 18, inkW: 2.4, inkHeavy: 5.6, hatch: false, cast: false });
      clipDraw(f, d, () => { for (const y of [10, 22, 34]) f.line([[-50, y - 2], [0, y - 8], [66, y + 4]].map(p => add(c, [p[0] * w, p[1]])), 2, near ? '#7a6a5e' : '#4a3e38', { op: 0.7 }); }); if (near) { split2(f, [add(c, [-8, -6]), add(c, [2, 18]), add(c, [-6, 50])], 6, { glowOp: 0.3, step: 14 }); f.line(Z([add(c, [30, 0]), add(c, [36, 20]), add(c, [32, 48])]), 3, INK); } }
  };
  leg('hf', 0.34); leg('ff', 0.34);

  // ---- the belly between them, burnt bare
  f.bone('spine_1');
  { const o = [[150, 880], [400, 900], [800, 920], [1200, 920], [1296, 900], [1270, 1000], [1160, 1066], [900, 1086], [620, 1080], [380, 1046], [210, 1010]], d = f.part(o, { fill: HOT[3], shade: 0.1, inkW: 2.6, inkHeavy: 6, hatch: false, cast: false }); relief(f, d, E.bbox(o), [{ c: [720, 900], rx: 620, ry: 190, h: 170 }], HOT.map(c => mix(c, '#0a0706', 0.3)), RO({})); glaze(f, [[330, 930], [560, 960], [820, 972], [1080, 962], [1220, 930], [1200, 1010], [1060, 1050], [820, 1070], [600, 1058], [420, 1026]], { cell: 26, gap: 3, fringe: false, heat: p => 0.95 - Math.abs(p[1] - 980) / 80 }); }

  leg('hn', 0); leg('fn', 0);

  // ---- the body under its coat
  const body = [[128, 640], [140, 540], [176, 450], [250, 392], [360, 366], [500, 356], [640, 340], [760, 312], [880, 266], [980, 232], [1070, 226], [1160, 258], [1240, 330], [1310, 430], [1350, 560], [1350, 720], [1320, 850], [1260, 930], [1100, 960], [800, 960], [500, 940], [300, 920], [180, 860], [138, 760]];
  const flow = p => { const top = p[0] < 640 ? 356 : 356 - 130 * Math.sin(Math.min(1, (p[0] - 640) / 430) * 1.57), v = Math.max(0, Math.min(1, (p[1] - top) / 170)), r = Math.max(0, (p[0] - 1140) / 200); return norm([-0.95 + v * 0.88 + r * 0.4, 0.22 + v * 0.95]); };
  const frost = p => { const top = p[0] < 640 ? 356 : 356 - 130 * Math.sin(Math.min(1, (p[0] - 640) / 430) * 1.57); return p[1] - top + 24 * Math.sin(p[0] * 0.021) + 16 * Math.sin(p[0] * 0.057); };
  const sad = p => Math.hypot((p[0] - 800) / 170, (p[1] - 380) / 74) < 1;   // the pale saddle every musk ox carries behind the hump
  const zoneT = p => (sad(p) ? SD : frost(p) < 150 ? FR : BR);
  split(f, () => furMass(f, body, { pal: BR, palAt: zoneT, flow, lie: [-0.5, 1], edge: p => p[1] > 880 ? 0 : p[1] < 480 ? 20 : 26, edgeGap: 26, len: p => 46 + Math.min(60, Math.max(0, frost(p)) * 0.2), w: 17, gap: 23, cap: 640, quiet: 0.3, th: [0.16, 0.42, 0.72], ink: 3, stray: 0.4, look: { inkW: 2.6, inkHeavy: 6, maxShade: 60, shadow: BR[3] }, under: () => { const top = x => (x < 640 ? 356 : 356 - 130 * Math.sin(Math.min(1, (x - 640) / 430) * 1.57)), Z0 = [], Z1 = []; for (let x = 100; x <= 1380; x += 20) { Z0.push([x, top(x) - 60, 1]); Z1.push([x, top(x) + 128 + 34 * Math.sin(x * 0.031) + (x / 20 % 2) * 34 + f.r() * 26, 1]); } f.flat([...Z0, ...Z1.reverse()], FR[1]); f.flat([[640, 350], [720, 322], [860, 300], [950, 330], [960, 400], [860, 452], [720, 456], [640, 420]], SD[1]); }, after: () => {
    // the hold's brand on the hump, burnt through to the hide, the hair grown wrong round it
    { const c = [1040, 380], G = frame(c, -0.12, 1); f.flat(G([[-54, -44], [10, -56], [56, -40], [60, 20], [30, 50], [-40, 46], [-62, 8]]), '#4a3d36', { op: 0.85 }); for (const q of [[[-30, -34], [-30, 34]], [[-30, 0], [28, -34]], [[-30, 0], [30, 34]], [[2, -18], [2, 18]]]) { f.line(G(q), 15, '#1c1210', { straight: true }); f.line(G(q).map(p => add(p, [2, -2])), 5, '#8a6a5a', { straight: true, op: 0.8 }); } for (let i = 0; i < 18; i++) { const a = i * 0.35, p = G([[Math.cos(a) * 62, Math.sin(a) * 54]])[0]; lock(f, p, norm([-0.4, 1]), 30, 11, 4, FR[1 + i % 2], 2.6); } }
  } }), [['spine_1', side([860, 640], [-1, 0], 260)], ['spine_2', [side([860, 640], [1, 0], 260), side([1210, 640], [-1, 0.1], 200)]], ['neck', side([1210, 640], [1, -0.1], 200)]]);

  // ---- the skirt: tier over tier of hanks, long and short, wide and thin, none hanging quite straight
  const BN = x => (x < 860 ? 'spine_1' : x < 1190 ? 'spine_2' : 'neck'); let only = '';
  const tier = (y0, amp, x0, x1, n, l0, l1, w0, w1, pick) => { const xs = Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * (i + 0.15 + f.r() * 0.7) / n).sort(() => f.r() - 0.5); for (const x of xs.filter(v => BN(v) === only)) { const y = y0(x) + (f.r() - 0.5) * amp, l = (l0 + (l1 - l0) * f.r()) * (f.r() < 0.2 ? 0.66 : 1), w = w0 + (w1 - w0) * Math.pow(f.r(), 1.6), sw = (f.r() - 0.62) * 70, b = (f.r() - 0.5) * 50; const [pal, t, end] = pick(x, y), tips = clump(f, [[x, y], [x + sw * 0.2 + b * 0.3, y + l * 0.34], [x + sw * 0.6 + b, y + l * 0.68], [x + sw, y + l]], w, pal, t, { ink: 3.2, open: true, end });
      if (f.r() < 0.34) { const q = tips[Math.floor(f.r() * tips.length)]; Q.icicle(f, add(q, [0, -12]), 26 + f.r() * 56, 9 + f.r() * 7, { drop: f.r() < 0.3 }); }
      if (f.r() < 0.05) { const p = [x + sw * 0.5 + b * 0.6, y + l * (0.5 + f.r() * 0.3)], r = 7 + f.r() * 6; f.part(Array.from({ length: 7 }, (_, i) => add(p, rot([r * (0.8 + f.r() * 0.4), 0], i * 0.9))), { fill: '#d5e2e7', shadow: '#6d8496', light: '#ffffff', shade: 0.45, inkW: 2, inkHeavy: 3.6, hatch: false, cast: false, gritOp: 0.15 }); } } };
  const lit = (x, y) => (x > 1000 ? 1 : x > 560 ? (f.r() < 0.5 ? 1 : 2) : 2);
  // one bone at a time, tail to head, so the coat makes three pictures and not a hundred
  for (const bn of ['spine_1', 'spine_2', 'neck']) { only = bn; f.bone(bn);
  tier(x => 700 + (x > 1100 ? -60 : 0), 50, 170, 1330, 25, 300, 380, 40, 96, (x, y) => [f.r() < 0.5 ? BR : f.r() < 0.4 ? SD : DK, Math.min(3, lit(x, y) + (f.r() < 0.5 ? 1 : 0))]);
  tier(x => 600 + (x < 300 ? 30 : 0), 70, 150, 1330, 28, 260, 360, 34, 84, (x, y) => [f.r() < 0.8 ? BR : SD, lit(x, y)]);
  tier(x => 500 + (x < 300 ? 40 : 0), 70, 150, 1320, 26, 260, 420, 26, 66, (x, y) => (f.r() < 0.4 ? [FR, lit(x, y), BR] : [f.r() < 0.3 ? SD : BR, lit(x, y)]));
  tier(x => 452 + (x < 300 ? 40 : 0) - (x > 900 ? 50 : 0), 60, 190, 1290, 24, 220, 380, 22, 54, (x, y) => [FR, Math.max(0, lit(x, y) - (f.r() < 0.4 ? 1 : 0)), f.r() < 0.7 ? BR : null]);
  }
  // the burnt ends: singed, curling, still catching
  for (const bn of ['spine_1', 'spine_2']) for (let i = 0; i < 23; i++) { const x = bn === 'spine_1' ? 190 + f.r() * 660 : 860 + f.r() * 450, y = 1010 + Math.sin(x * 0.02) * 24 + f.r() * 40; f.bone(bn); f.stroke([[x, y - 40], [x - 3, y - 14], [x + 6, y], [x + 14, y - 6]], 6, '#17100e', { op: 0.9 }); if (f.r() < 0.4) f.flat(ell([x + 12, y - 5], 3.4, 2.8, 0, 6), f.r() < 0.5 ? P.lampL : P.lamp); }
  // hoar packed along the spine
  for (const bn of ['spine_1', 'spine_2']) for (let i = 0; i < 45; i++) { const x = bn === 'spine_1' ? 300 + f.r() * 560 : 860 + f.r() * 340, p = [x, (x < 640 ? 356 : 356 - 130 * Math.sin(Math.min(1, (x - 640) / 430) * 1.57)) + 6 + Math.pow(f.r(), 2) * 56]; if (sad(p) && f.r() < 0.6) continue; f.bone(bn); lock(f, p, rot(flow(p), (f.r() - 0.5) * 0.4), 34 + f.r() * 26, 11, 5, f.r() < 0.6 ? '#f6fafa' : '#dbe5e9', f.r() < 0.5 ? 2 : 0); }
  // the tail, a stub lost in hair; a length of sledge trace still fast to the breeching
  f.bone('tail'); clump(f, [[168, 520], [136, 580], [138, 650], [122, 720]], 56, BR, 2, { ink: 3.6 }); clump(f, [[156, 540], [120, 600], [118, 650], [98, 690]], 40, FR, 2, { ink: 3.4 });
  f.bone('trace'); { const t = [[196, 836], [150, 960], [120, 1120], [108, 1270], [60, 1350], [-40, 1362], [-120, 1358]]; f.line(t, 24, INK); f.line(t, 16, '#6b5a44'); const C = Q.spline(t, 6), S = Q.arcLen(C); for (let u = 6; u < S[S.length - 1]; u += 15) { const a = Q.at(C, S, u); f.stroke([add(a.p, mul(a.n, 8)), add(add(a.p, mul(a.n, -8)), mul(a.d || [0, 1], 10))], 3.6, INK, { op: 0.85 }); f.stroke([add(add(a.p, mul(a.n, 6)), [2, 4]), add(add(a.p, mul(a.n, -3)), [2, 9])], 2.6, '#b09a78', { op: 0.75 }); } for (const [dx, dy] of [[-26, -10], [-32, 2], [-24, 10]]) f.line([[-118, 1358], [-118 + dx, 1358 + dy]], 3.6, '#8d795c'); }

  // ================= the head: long, heavy, low
  f.bone('head');
  { const J = [[1262, 610], [1290, 540], [1340, 500], [1396, 520], [1430, 590], [1462, 660], [1506, 742], [1552, 812], [1584, 862], [1590, 906], [1564, 940], [1524, 954], [1480, 940], [1440, 900], [1392, 866], [1330, 830], [1282, 770], [1256, 690]];
    // the mane and beard behind and below it
    for (const [x, y, l, w, t] of [[1270, 720, 300, 80, 3], [1312, 770, 280, 70, 3], [1244, 660, 320, 70, 2], [1352, 830, 230, 60, 3], [1398, 868, 190, 54, 2], [1290, 790, 230, 60, 2], [1440, 900, 120, 40, 3]]) clump(f, [[x, y], [x + 8, y + l * 0.35], [x - 14, y + l * 0.7], [x - 6, y + l]], w, t === 2 ? FR : BR, t, { ink: 3.6 });
    const flowH = p => norm(p[0] < 1400 ? [-0.7, 0.9] : [-0.62, -0.5 + (p[1] - 800) * 0.004]);
    furMass(f, J, { pal: DK, palAt: p => { const t = (p[0] - 1290) * 0.56 + (p[1] - 560) * 0.83; return t > 330 ? SD : t > 285 ? BR : DK; }, flow: flowH, lie: [-0.8, -0.4], edge: p => p[0] > 1480 ? 4 : p[1] > 780 ? 26 : 12, edgeGap: 18, under: () => f.flat([[1420, 760], [1500, 690], [1600, 820], [1620, 960], [1480, 970], [1430, 890]], BR[1]), len: p => p[0] > 1470 ? 22 : 34, w: 11, gap: 15, cap: 200, quiet: 0.35, th: [0.22, 0.52, 0.78], ink: 2.4, look: { inkW: 2.6, inkHeavy: 6, maxShade: 34 }, after: () => {
      f.flat([[1470, 700], [1506, 742], [1552, 812], [1584, 862], [1560, 856], [1508, 800], [1464, 740]], '#a59a86', { op: 0.6 });   // the bridge catching the light
      f.flat([[1430, 890], [1480, 880], [1540, 916], [1560, 950], [1480, 950]], '#1b1714', { op: 0.6 }); f.stroke([[1420, 690], [1452, 780], [1446, 850], [1412, 880]], 9, '#0f0c0a', { op: 0.8 });
      // the jaw it burnt drinking at the vent
      split2(f, [[1404, 838], [1434, 850], [1452, 886], [1492, 900]], 9, { glowOp: 0.3 }); for (let i = 0; i < 12; i++) { const p = [1390 + f.r() * 90, 840 + f.r() * 70]; f.stroke([p, add(p, [-10, 8]), add(p, [-14, 18])], 5, '#120c0a', { op: 0.8 }); } } });
    // nostril, lip, breath frozen on the muzzle
    f.part([[1540, 838], [1568, 846], [1590, 874], [1592, 904], [1572, 914], [1552, 890], [1536, 862]], { fill: '#3a302e', shadow: '#110c0c', light: '#8d7d78', shade: 0.42, inkW: 2.4, inkHeavy: 5, hatch: false, cast: false }); f.flat([[1556, 868], [1574, 868], [1584, 884], [1574, 894], [1560, 884]], '#080505'); f.stroke([[1548, 846], [1568, 852], [1584, 870]], 5, '#c9b9b2', { op: 0.75 }); f.stroke([[1584, 916], [1552, 924], [1514, 916], [1480, 896]], 7, INK); f.line([[1576, 910], [1550, 916]], 2.6, '#a59a86', { op: 0.7 });
    Q.icicles(f, [[1494, 946], [1530, 952], [1568, 936]], 5, 26, 74); 
    // eye: small, deep, rolled toward us; the lid heavy with frost
    { const e = [1442, 676], G = frame(e, 0.7, 1); f.flat(G([[-32, -4], [-14, -18], [12, -18], [30, -2], [16, 14], [-14, 14]]), '#0b0807'); f.flat(G([[-17, 0], [-6, -8], [9, -7], [17, 1], [6, 8], [-8, 7]]), '#6d3a16'); f.flat(G([[-4, -7], [6, -6], [7, 5], [-2, 7]]), '#0a0605'); f.flat(ell(G([[8, -4]])[0], 3, 2.4, 0, 7), '#f6ead0'); f.stroke(G([[-34, -6], [-12, -24], [14, -23], [34, -4]]), 9, '#1a1512'); for (let i = 0; i < 6; i++) f.stroke(G([[-26 + i * 10, -18], [-32 + i * 10, -30], [-42 + i * 10, -36]]), 5, i % 2 ? '#e6eef0' : '#b9c6cd'); f.stroke(G([[-24, 18], [0, 22], [24, 14]]), 4, '#7b7266', { op: 0.8 }); }
    // ear, half lost in the wool behind the horn
    furMass(f, [[1262, 640], [1226, 640], [1186, 664], [1172, 694], [1206, 704], [1248, 690]], { pal: DK, palAt: () => BR, flow: () => norm([-1, 0.4]), lie: [-1, 0.3], edge: 16, len: 26, w: 9, gap: 14, cap: 60, look: { inkW: 2.4, inkHeavy: 4.6 } });
    // halter: rope over the nose and up behind the horn, a ring through the nostrils
    const rope = (q, w) => { f.line(q, w + 7, INK); f.line(q, w, '#a28c66'); const C = Q.spline(q, 4), S = Q.arcLen(C); for (let u = 4; u < S[S.length - 1]; u += 10) { const a = Q.at(C, S, u); f.stroke([add(a.p, mul(a.n, w * 0.5)), add(add(a.p, mul(a.n, -w * 0.5)), [3, 6])], 2.8, '#3f3322', { op: 0.9 }); } };
    rope([[1520, 756], [1496, 806], [1486, 862], [1478, 936]], 12); rope([[1494, 812], [1420, 790], [1350, 740], [1290, 650]], 12); f.part(ell([1494, 812], 15, 15, 0, 9), { fill: '#a28c66', shadow: '#3f3322', light: '#d8c49c', shade: 0.45, inkW: 2.4, inkHeavy: 4.4, hatch: false, cast: false });
    const rg = ell([1588, 938], 24, 32, 0.2, 18).slice(0, 18); f.line([...rg, rg[0]].slice(0, 16), 14, INK); f.line([...rg, rg[0]].slice(0, 16), 7.4, '#77716a'); f.line(rg.slice(12, 17), 2.6, '#cfc8bc'); }
  // the horns: a boss like a helmet across the brow, then down past the eye, out, and up to the point
  const horn = (C0, wd, T, chip) => { const C = Q.spline(C0, 5), S = Q.arcLen(C), L = S[S.length - 1], m = wd.length - 1, W = t => { const a = Math.min(m - 1, Math.floor(t * m)), u = t * m - a; return wd[a] + (wd[a + 1] - wd[a]) * u; }, q = (t, v) => { const a = Q.at(C, S, L * t); return add(a.p, mul(a.n, v * W(t) / 2)); }, o = []; for (let i = 0; i <= 20; i++) o.push(q(i / 20, 1)); for (let i = 20; i >= 0; i--) o.push(q(i / 20, -1));
      const d = f.part(o, { fill: T[2], shade: 0.1, inkW: 3, inkHeavy: 7, hatch: false, cast: false, gritOp: 0.2 }), ks = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1]; relief(f, d, E.bbox(o), [{ p: ks.map(t => q(t, 0)), r: ks.map(t => W(t) / 2 + 1), h: 0.95 }], T, RO({ step: 3.4, hatch: 11, hl: 22, hw: 2.2, noise: 0.07 }));
      clipDraw(f, d, () => { for (let i = 0; i < 16; i++) { const v = -0.9 + i * 0.12, a = f.r() * 0.2, e = 0.4 + f.r() * 0.3, s = []; for (let j = 0; j <= 6; j++) s.push(q(a + (e - a) * j / 6, v)); f.stroke(s, 3.4, i % 2 ? T[3] : T[0], { op: 0.7 }); } f.flat([q(0.8, 1.3), q(1.02, 1.3), q(1.02, -1.3), q(0.8, -1.3), q(0.74, 0)], '#241d17', { op: 0.75 }); for (let i = 0; i < 5; i++) f.stroke([q(0.62 + i * 0.02, -0.8 + i * 0.4), q(0.76, -0.8 + i * 0.4), q(0.86, -0.7 + i * 0.35)], 5, '#241d17', { op: 0.8 }); if (chip) { f.flat(Z([q(0.955, 1.3), q(0.95, 0.2), q(0.985, -0.1), q(1.02, -1.4), q(1.05, 1.3)]), '#c9b894'); } }); return q; };
  const HT = ['#f2e8cf', '#cdbd9b', '#9c8a6a', '#5e5040', '#322a22'];
  f.bone('head'); horn([[1410, 520], [1440, 590], [1500, 640], [1556, 640], [1590, 590], [1596, 540]], [70, 74, 56, 40, 24, 8], HT.map(c => mix(c, '#2a2a30', 0.3)));
  { const o = [[1300, 520], [1334, 478], [1390, 466], [1438, 494], [1458, 540], [1444, 596], [1410, 620], [1366, 600], [1320, 580]], d = f.part(o, { fill: HT[2], shade: 0.1, inkW: 2.8, inkHeavy: 6, hatch: false, cast: false }); relief(f, d, E.bbox(o), [{ c: [1370, 556], rx: 110, ry: 96, h: 70 }, { p: [[1424, 480], [1412, 540], [1424, 610]], r: [9, 10, 9], h: 1, add: true, k: -1 }], HT, RO({ step: 3.4, hatch: 11, hl: 22, hw: 2.2, noise: 0.12 })); clipDraw(f, d, () => { for (let i = 0; i < 16; i++) { const a = [1310 + i * 9, 474 + (i % 3) * 8]; f.stroke([a, add(a, [6, 34]), add(a, [2, 74 + f.r() * 30])], 4, i % 2 ? HT[3] : HT[0], { op: 0.7 }); } }); }
  const hq = horn([[1396, 516], [1330, 540], [1290, 620], [1296, 730], [1350, 812], [1430, 824], [1488, 770], [1506, 690]], [112, 128, 116, 96, 78, 58, 34, 8], HT, true);
  for (let i = 0; i < 26; i++) { const t = f.r() * 0.34, p = hq(t, 0.3 + f.r() * 0.6); f.stroke([p, add(p, [4, -8]), add(p, [6, -18])], 4, '#f4f9f9', { op: 0.9 }); } Q.icicles(f, [hq(0.36, -0.9), hq(0.5, -0.9)].map(p => add(p, [0, 6])), 3, 26, 60);
  // its breath
  veil(f, [[[1586, 872], [1626, 884], [1660, 860], [1700, 872], [1740, 840]], [[1584, 890], [1630, 918], [1676, 908], [1720, 926], [1770, 900]]], { b: '#cfd8da', l: '#f4f8f7', s: '#a9b6bd', d: '#7d8f9b' }, { n: 12, w: 11, wave: 9, op: 0.6, fine: 0.6, fade: [0.1, 0.7] });

  // ---- what is left of the yoke
  f.bone('yoke');
  { const W = o => Object.assign({ fill: '#6e5a45', shadow: '#211710', light: '#ad947a', shade: 0.42, maxShade: 30, inkW: 3, inkHeavy: 7.4, hatch: false, cast: false }, o);
    f.flat([[1118, 292], [1200, 268], [1300, 286], [1330, 360], [1312, 446], [1236, 476], [1150, 470], [1108, 420], [1100, 340]], '#2b2420', { op: 0.42 });   // the hollow it has worn in the wool
    const bow = [[1206, 380], [1172, 480], [1164, 600], [1186, 730], [1230, 840], [1272, 900]]; f.line(bow, 44, INK); f.line(bow, 34, '#7a654e'); f.line(bow.map(p => add(p, [8, -2])), 7, '#c0a88a', { op: 0.8 }); f.line(bow.map(p => add(p, [-10, 2])), 7, '#2e2218', { op: 0.7 }); for (let i = 0; i < 5; i++) { const p = bow[i], q = bow[i + 1]; f.stroke([lerp(p, q, 0.2), add(lerp(p, q, 0.5), [2, 0]), lerp(p, q, 0.85)], 3, INK, { op: 0.6 }); }
    // the beam lies across the neck, so its sawn end faces us: squared, split, bolted
    const b = Z([[1150, 316], [1270, 300], [1292, 326], [1298, 400], [1276, 426], [1160, 440], [1140, 414], [1136, 340]]), d = f.part(b, W()); clipDraw(f, d, () => { for (let i = 0; i < 9; i++) f.stroke([[1144 + i * 4, 330 + i * 12], [1210, 322 + i * 12], [1290 - i * 2, 316 + i * 12]], 3, i % 2 ? '#2c2016' : '#b89f82', { op: 0.6 }); f.flat(Z([[1190, 300], [1206, 344], [1196, 372], [1218, 440], [1208, 440], [1186, 376], [1194, 344], [1180, 302]]), '#140d08'); f.flat(Z([[1136, 300], [1300, 290], [1296, 330], [1240, 324], [1180, 340], [1138, 336]]), '#e8eff1', { op: 0.92 }); });
    f.part(Z([[1236, 352], [1284, 346], [1288, 396], [1240, 402]]), { fill: '#4b4644', shadow: '#131010', light: '#a29a92', shade: 0.42, inkW: 2.6, inkHeavy: 5, hatch: false, cast: false }); for (const p of [[1250, 366], [1274, 362], [1252, 390], [1276, 386]]) f.rivet(p, 5, '#77706a');
    // snapped short on the far side
    f.part(Z([[1272, 306], [1330, 288], [1342, 306], [1360, 298], [1352, 326], [1372, 338], [1344, 352], [1296, 356]]), W({ fill: '#54432f' })); Q.icicles(f, [[1160, 438], [1270, 426]], 4, 24, 60); }
  // years of wool grown round it: hair falls over its back edge and end, stands up along the foot of it, and only the bolted face is clear
  { const L = []; for (let i = 0; i < 26; i++) { const t = i / 25; L.push([[1104 + t * 34 + f.r() * 22, 286 + t * 158], norm([0.8 - t * 0.55, 0.55 + t * 0.6]), 46 + f.r() * 34, t < 0.55 ? 1 : 2]); } for (let i = 0; i < 22; i++) { const t = i / 21; L.push([[1126 + t * 116, 296 - 10 * Math.sin(t * 3) + f.r() * 10], norm([0.35 - t * 0.2, 1]), 26 + f.r() * 30, f.r() < 0.6 ? 0 : 1]); } for (let i = 0; i < 24; i++) { const t = i / 23; L.push([[1140 + t * 150, 466 - t * 14 + f.r() * 16], norm([-0.25 + f.r() * 0.3, -1]), 24 + f.r() * 20, 2 + (f.r() < 0.4 ? 1 : 0)]); } L.sort((a, b) => a[0][1] - b[0][1]); for (const [p, d, l, t] of L) lock(f, p, d, l, 13 + f.r() * 7, (f.r() - 0.5) * 12, FR[t], f.r() < 0.6 ? 2.4 : 0, { inkOp: 0.75, lit: t && f.r() < 0.5 ? FR[t - 1] : null }); }
  f.bone('chain'); { const c = Q.spline([[1206, 420], [1184, 500], [1200, 590], [1188, 680], [1200, 760]], 5), S = Q.arcLen(c); for (let i = 0; i * 38 < S[S.length - 1]; i++) { const p = Q.at(c, S, i * 38 + 12), p2 = Q.at(c, S, i * 38 + 22), a = Math.atan2(p2.p[1] - p.p[1], p2.p[0] - p.p[0]), last = (i + 1) * 38 >= S[S.length - 1]; if (i % 2) { const e = [[-22, 0], [22, 0]].map(v => add(p.p, rot(v, a))); f.line(e, 17, INK); f.line(e, 9, '#7a736c'); f.line(e.map(v => add(v, [1, -2])), 2.6, '#cbc4b9'); } else { const e = [[-24, 0], [-16, -12], [14, -12], [24, 0], [14, 12], [-16, 12]].map(v => add(p.p, rot(v, a))), r = last ? e.slice(0, 5) : [...e, e[0]]; f.line(r, 16, INK); f.line(r, 8, '#6a645e'); f.line(r.slice(1, 3), 2.6, '#b9b1a6'); } } }
  f.bone('root'); f.flat([[120, 1372], [400, 1362], [900, 1360], [1300, 1366], [1420, 1376], [1200, 1390], [600, 1394], [220, 1388]], '#141a26', { op: 0.45 });
  return f;
}

module.exports = { heroes: [{ key: 'musk_ox', name: 'Musk Ox', tier: 'elite', w: 1700, h: 1400, flip: true, build: muskOx }] };
