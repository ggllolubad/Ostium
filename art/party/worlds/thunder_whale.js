// World VI, the Thunder Whale, redrawn (2026-12-23). "The storm on the coast is its song." An old bull whale come up out of the
// wash beside the wreckers' beach, singing. A sperm whale's head, blunt as a cliff, the skin behind it furrowed like bark;
// the narrow jaw dropped, and the mouth it opens a real one: the pale palate with its sockets, the tongue, the throat
// going down behind it, the far rim of the jaw with its own teeth. Nothing of the room is seen between the jaws.
// It has carried the harpoons for fifty years: each stands in a pucker of scar with rust run down from it and its burnt fern
// round it; what rope is left hangs plumb. The Tooth is driven into the blowhole. The eye has a white cataract.
// The sea it stands in heaps up round it and breaks up at its ends. Bones as before. Built facing right.
'use strict';
const { K, E, INK, T2, split, side, rnd, clipDraw, soft, glow, rib, water, splash, jet, foamLine, lens, drip, rope, tidy, vapour } = require('./kit_foe3');
const D = require('./kit_flesh3');
const V = require('./kit_VI');
const { add, sub, mul, lerp, rot, mix, ell, frame, Fig } = E;
const W = 1600, H = 1600;

function thunderWhale() {
  const f = new Fig(V.base(601, H, { grimeY: null }));
  const c = '#4d5966', d = '#262e39', dd = '#11161e', l = '#8b9ba8', ll = '#c6d3da', wl = 1360;
  f.joint('water', [800, 1330]).joint('body', [297, 1200], 'water').joint('jaw', [806, 1120], 'body').joint('fin', [640, 1330], 'body').joint('ropes', [559, 540], 'body').joint('arcs', [499, 287], 'body');
  const top = [[20, 1420], [70, 1290], [170, 1130], [310, 950], [470, 785], [650, 625], [830, 490], [1010, 388], [1180, 330], [1320, 330], [1420, 382], [1486, 480], [1512, 600], [1500, 706], [1452, 780]], lipU = [[1370, 806], [1250, 836], [1120, 876], [1000, 928], [890, 992], [806, 1064]], under = [[790, 1130], [822, 1230], [842, 1340], [790, 1440], [440, 1486], [150, 1470], [44, 1440]];
  const body = [...top, ...lipU, ...under];
  // a point on the flank: u along from the water to the snout, v 0 the back .. 1 the lip and belly
  const back = rib(top.slice(0, 13), top.slice(0, 13).map(() => 1), 8), low = rib([[420, 1560], [560, 1420], [700, 1270], [800, 1100], [900, 985], [1010, 922], [1130, 872], [1260, 832], [1380, 804], [1480, 740]], Array(10).fill(1), 8);
  const at = (u, v) => lerp(back.at(u).p, low.at(u).p, v), run = (u0, u1, v, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const u = u0 + (u1 - u0) * i / n; return at(u, typeof v === 'function' ? v(u) : v); }), plane = (u0, u1, v0, v1) => [...run(u0, u1, v0), ...run(u0, u1, v1).reverse()];

  // =========== the sea behind it
  f.bone('water'); water(f, { x0: 0, x1: 1560, y: 1424, d: 230, foam: 0.5, rag: 220, col: '#25323c', deep: '#101820', sky: '#617683' });
  for (const [x, y, h2, le] of [[20, 1370, 120, -70], [60, 1360, 170, -60], [860, 1340, 130, 40], [900, 1350, 90, 60], [940, 1360, 140, 80]]) for (let i = 0; i < 4; i++) jet(f, [x + rnd(f, -20, 20), y], h2 * rnd(f, 0.4, 1), le * rnd(f, 0.6, 1.3), rnd(f, 5, 10), { col: '#7d97a2', lit: '#c5d6da' });

  // =========== the inside of the mouth. The far jaw, the tongue and the cheek stretched between the jaws all belong to the
  // jaw: the cheek goes up a long way behind the skull, so however far the jaw drops there is flesh behind it, never the room
  const jU = [[800, 1096], [900, 1128], [1030, 1140], [1160, 1122], [1290, 1078], [1400, 1022], [1456, 1000]], jL = [[1490, 1006], [1496, 1034], [1440, 1080], [1320, 1146], [1180, 1206], [1040, 1236], [920, 1240], [826, 1214]];
  const HJ = [806, 1120], po = (r, a) => add(HJ, [Math.cos(a) * r, Math.sin(a) * r]);
  f.bone('jaw');
  const cheek = [[760, 1100], [800, 960], po(330, -1.16), po(470, -1.12), po(560, -1.0), po(600, -0.84), po(604, -0.68), po(592, -0.52), po(584, -0.38), po(596, -0.24), [1420, 1026], ...jU.slice(0, 6).reverse(), [780, 1130]];
  f.part(cheek, { fill: '#5a3a40', shadow: '#1d0e14', light: '#80565a', shade: 0.2, maxShade: 50, inkW: 2.4, inkHeavy: 4.4, cast: false });
  clipDraw(f, cheek, () => {
    f.flat([[720, 1120], po(230, -1.3), po(300, -1.0), po(270, -0.6), po(250, -0.2), [980, 1150], [780, 1170]], '#1d0e14', { op: 0.9 }); f.flat([[720, 1110], po(150, -1.3), po(200, -0.8), po(170, -0.3), [900, 1130], [760, 1150]], '#080406');
    // folds of the cheek, each following the arc the jaw swings on
    for (let i = 0; i < 9; i++) { const r = 268 + i * 38, g = [0.1, -0.16, -0.36, -0.56, -0.78, -1.0, -1.2].map((t, j) => po(r + 9 * Math.sin(j * 1.7 + i * 2.1), t)), w = i % 3 === 0 ? 11 : 8; f.stroke(g, w, '#1d0e14', { op: 0.75 }); f.stroke(g.map(p => add(p, [12, 3])), 6, '#9a6a6a', { op: 0.5 }); }
    for (let i = 0; i < 40; i++) { const p = po(rnd(f, 300, 590), rnd(f, -1.0, -0.1)); f.stroke([p, add(p, [rnd(f, -3, 3), rnd(f, 12, 30)])], 2.6, i % 2 ? '#1d0e14' : '#a87a78', { op: 0.4 }); }
    // the far rim of the jaw, its teeth
    const fj = [[930, 1090], [1050, 1088], [1180, 1066], [1300, 1024], [1404, 974], [1440, 966], [1440, 1010], [1310, 1080], [1170, 1130], [1000, 1140]]; f.part(fj, { fill: '#6b4a4e', shadow: '#2c171c', light: '#96706f', shade: 0.35, inkW: 2, inkHeavy: 3.6, cast: false });
    for (let i = 0; i < 9; i++) { const t = (i + 0.4) / 9, p = lerp(lerp([960, 1092], [1200, 1062], Math.min(1, t * 1.9)), [1410, 972], Math.max(0, t * 1.9 - 1) / 0.9), h = 30 + (i * 13) % 17; f.flat([[p[0] - 9, p[1] + 6], [p[0] - 5, p[1] - h * 0.6], [p[0] - 1, p[1] - h, 1], [p[0] + 8, p[1] - h * 0.5], [p[0] + 10, p[1] + 4]], '#a59b80', { stroke: INK, sw: 2 }); }
    // the tongue, short and thick, lying back
    const tg = [[860, 1130], [900, 1072], [990, 1046], [1090, 1054], [1170, 1080], [1190, 1106], [1130, 1130], [1010, 1150]]; f.part(tg, { fill: '#9c6a68', shadow: '#4a2a30', light: '#cda09a', shade: 0.4, maxShade: 26, inkW: 2.2, inkHeavy: 4, cast: false }); f.stroke([[900, 1104], [1010, 1076], [1140, 1096]], 9, '#4a2a30', { op: 0.6 }); f.stroke([[930, 1080], [1010, 1060], [1090, 1066]], 8, '#e3bfb8', { op: 0.6 });
    f.flat([[740, 1160], [900, 1146], [1100, 1150], [1300, 1090], [1420, 1030], [1420, 1080], [900, 1200]], '#1d0e14', { op: 0.5 });
  });
  // the palate goes with the skull
  f.bone('body');
    // the palate: pale, ribbed, the sockets where the lower teeth have worn into it
    const pal = [[806, 1064], [890, 992], [1000, 928], [1120, 876], [1250, 836], [1370, 806], [1450, 780], [1430, 850], [1330, 884], [1210, 916], [1100, 956], [1000, 1010], [900, 1080]]; f.part(pal, { fill: '#a88c8a', shadow: '#523a42', light: '#d5bfb8', shade: 0.3, maxShade: 26, inkW: 2, inkHeavy: 3.4, cast: false }); for (let i = 0; i < 26; i++) { const t = i / 25, a = lerp([850, 1040], [1430, 790], t), b = add(a, [26, 74 - 14 * t]); f.stroke([add(a, [0, -14 + 26 * t * (1 - t)]), lerp(a, b, 0.5), b], 5, '#523a42', { op: 0.55 }); f.stroke([add(a, [8, -10]), add(lerp(a, b, 0.5), [7, 0])], 4, '#e6d5cd', { op: 0.5 }); } for (let i = 0; i < 10; i++) { const p = lerp([930, 994], [1400, 826], i / 9); f.flat([[p[0] - 15, p[1] + 12, 1], [p[0] - 4, p[1] + 2], [p[0] + 13, p[1] + 3], [p[0] + 17, p[1] + 13, 1], [p[0] + 4, p[1] + 20]], '#3a242b', { op: 0.95 }); }
  for (const [x, y, h2] of [[1080, 902, 120], [1196, 866, 90], [1290, 836, 150], [900, 1000, 70]]) { f.stroke([[x, y], [x + 4, y + h2 * 0.5], [x + 1, y + h2]], 5, '#a8c4d0', { op: 0.6 }); drip(f, [x + 1, y + h2 - 4], 2.2); } // strings of water across the gape

  f.bone('jaw');
  const jaw = [...jU, ...jL]; f.part(jaw, { fill: '#64727f', shadow: dd, light: ll, shade: 0.36, maxShade: 40, inkW: 2.8, inkHeavy: 5.4, tex: 'mottle601', texOp: 0.3 });
  clipDraw(f, jaw, () => { f.flat([[780, 1200], [960, 1194], [1130, 1176], [1300, 1110], [1500, 1010], [1520, 1120], [1100, 1300], [780, 1280]], dd, { op: 0.6 }); f.stroke([[830, 1122], [1030, 1158], [1180, 1138], [1320, 1086], [1450, 1016]], 12, ll, { op: 0.6 }); f.stroke([[860, 1160], [1040, 1184], [1200, 1160], [1360, 1094]], 5, INK, { op: 0.6 }); for (let i = 0; i < 40; i++) { const t = f.r(), p = lerp([850, 1190], [1420, 1056], t), q = add(p, [rnd(f, -20, 20), rnd(f, -30, 16)]); f.stroke([q, add(q, [rnd(f, 14, 40), rnd(f, -12, 2)])], 3, i % 3 ? dd : l, { op: 0.6 }); } for (const x of [0, 14, 28, 44]) f.stroke([[1100 + x, 1150], [1150 + x, 1176], [1190 + x, 1206]], 3.4, ll, { op: 0.6 }); });
  f.part([[840, 1106], [960, 1134], [1090, 1130], [1240, 1090], [1380, 1026], [1450, 996], [1462, 1008], [1390, 1050], [1240, 1116], [1080, 1156], [950, 1156], [846, 1130]], { fill: '#8f6a6a', shadow: '#4a2a30', light: '#c79f98', shade: 0.35, inkW: 2, inkHeavy: 3, cast: false }); // gum
  { const T = rib([[880, 1122], [1000, 1138], [1130, 1118], [1260, 1076], [1380, 1022], [1446, 994]], [1, 1, 1, 1, 1, 1], 8); for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, p = T.on(u, 0), h2 = [40, 52, 34, 58, 60, 20, 62, 54, 66, 48, 56, 40][i], a = (u - 0.4) * 0.5 - 0.14, q = frame(p, a, 1), w = 12.5; if (i === 5) { f.part(q([[-w, 6], [-w * 0.9, -12, 1], [-2, -20, 1], [3, -11, 1], [w * 0.8, -16, 1], [w, 6]]), { fill: '#b5aa8c', shadow: '#5a5038', light: '#ece4c8', shade: 0.42, inkW: 2, inkHeavy: 3.4, cast: false }); continue; } f.part(q([[-w, 8], [-w * 0.8, -h2 * 0.5], [-w * 0.1, -h2], [w * 0.36, -h2 * 0.98], [w * 0.86, -h2 * 0.5], [w, 8]]), { fill: '#c9bf9f', shadow: '#6a5f44', light: '#f5efd8', shade: 0.42, inkW: 2.2, inkHeavy: 3.8, castOp: 0.4, hatch: false }); f.stroke(q([[-w * 0.4, -h2 * 0.2], [-w * 0.1, -h2 * 0.8]]), 3, '#6a5f44', { op: 0.7 }); } }
  for (const [x, y, rx, ry, n] of [[1420, 1082, 60, 16, 13], [1330, 1138, 40, 14, 8], [1190, 1196, 50, 14, 10], [980, 1232, 60, 12, 10]]) V.barnacles(f, [x, y], rx, ry, n, 7, 16);
  for (const [x, y, le, w] of [[1440, 1096, 150, 12], [1396, 1106, 96, 9], [1210, 1212, 120, 10], [1160, 1220, 70, 8]]) { V.kelpHang(f, [x, y], le, w, 8); } for (const [x, y, h2] of [[1474, 1044, 80], [1370, 1130, 60], [1270, 1176, 96], [1070, 1240, 80]]) { f.stroke([[x, y], [x + 3, y + h2 * 0.5], [x, y + h2]], 5, '#a8c4d0', { op: 0.65 }); drip(f, [x, y + h2 - 4], 2.2); }

  // =========== the whale
  f.bone('body');
  f.part(body, { fill: c, shadow: d, light: l, shade: 0.06, maxShade: 26, inkW: 3, inkHeavy: 6, tex: 'mottle601', texOp: 0.22 });
  clipDraw(f, body, () => {
    // the great planes: the back and brow lit, the flank, the under side dark with an edge that rises and falls over the skull
    const e1 = u => 0.56 - 0.1 * Math.sin(u * 5) + 0.02 * Math.sin(u * 47), e2 = u => e1(u) + 0.22 + 0.02 * Math.sin(u * 61);
    f.flat(plane(0, 1, e1, 1.6), d, { op: 0.82 }); f.flat(plane(0, 0.93, e2, 1.6), dd, { op: 0.62 }); f.flat(plane(0.3, 0.97, 0.05, u => 0.2 + 0.03 * Math.sin(u * 40)), l, { op: 0.5 }); f.flat([[1330, 340], [1430, 390], [1500, 500], [1530, 620], [1500, 740], [1440, 730], [1450, 600], [1420, 480]], l, { op: 0.55 }); f.flat([[1420, 420], [1486, 500], [1514, 620], [1496, 690], [1470, 600]], ll, { op: 0.45 });
    f.flat([[1150, 860], [1300, 790], [1450, 740], [1480, 780], [1380, 830], [1200, 880]], dd, { op: 0.6 });
    // cross-hatching along both edges
    for (let i = 0; i < 120; i++) { const u = i / 120 + rnd(f, 0, 0.006), v = e1(u); f.stroke([at(u, v - 0.02 - 0.05 * f.r()), at(u + 0.004, v + 0.05), at(u + 0.004, v + 0.1 + 0.08 * f.r())], rnd(f, 3, 5.4), dd, { op: 0.62 }); }
    // the furrowed skin behind the head: long ridges running down the flank, none the same, forking
    for (let i = 0; i < 52; i++) { const u0 = 0.02 + i * 0.0104, v0 = rnd(f, 0.06, 0.3), v1 = rnd(f, 0.62, 1.05), k = (0.56 - u0) * 0.09, g = Array.from({ length: 7 }, (_, j) => { const v = v0 + (v1 - v0) * j / 6; return at(u0 + 0.03 * Math.sin(v * 3 + i) * 0.4 + v * k, v); }), w = rnd(f, 6, 11) * (0.5 + 0.5 * Math.min(1, (0.6 - u0) * 5)); f.stroke(g, w, dd, { op: 0.78 }); f.stroke(g.map(p => add(p, [w * 0.7, -w * 0.45])), w * 0.6, i % 3 ? l : ll, { op: 0.42 }); if (i % 4 === 0) { const j = 3; f.stroke([g[j], at(u0 + 0.018 + v0 * k, v0 + (v1 - v0) * 0.66), at(u0 + 0.022, v0 + (v1 - v0) * 0.86)], w * 0.6, dd, { op: 0.7 }); } }
    // old rakes of teeth, white and parallel; long scars
    for (const [u, v, a, n, L] of [[0.72, 0.36, 0.5, 5, 190], [0.86, 0.56, -0.9, 4, 150], [0.63, 0.7, 0.1, 5, 160], [0.5, 0.3, -1.1, 4, 130], [0.93, 0.3, 1.0, 4, 120]]) { const p = at(u, v); for (let i = 0; i < n; i++) { const q = frame(add(p, rot([0, i * 15 - 30], a)), a + rnd(f, -0.05, 0.05), 1), Ls = L * rnd(f, 0.6, 1.1); f.stroke(q([[0, 0], [Ls * 0.5, 7], [Ls, -3]]), 6.4, dd, { op: 0.6 }); f.stroke(q([[2, -1], [Ls * 0.5, 5.4], [Ls * 0.97, -3.4]]), 3.8, ll, { op: 0.85 }); } }
    // sucker scars: broken crescents, never whole rings
    for (let i = 0; i < 22; i++) { const p = at(rnd(f, 0.6, 0.98), rnd(f, 0.42, 0.94)), r = rnd(f, 9, 20), a = rnd(f, 0, 6); f.line(ell(p, r, r * 0.86, a, 14).slice(0, 5 + i % 4), 3.4, i % 3 ? '#93a3ae' : ll, { op: 0.65 }); }
    for (let i = 0; i < 70; i++) { const p = at(f.r(), f.r()), k = rnd(f, 4, 12); f.flat(lens(p, k * 1.6, k * 0.5), i % 2 ? dd : l, { op: 0.35 }); }
    // the seam of the lip and the crease of the cheek
    f.stroke([[1470, 764], [1330, 796], [1180, 842], [1010, 908], [880, 984], [786, 1070]], 15, ll, { op: 0.5 }); f.stroke([[1460, 744], [1320, 776], [1160, 826], [1000, 888], [860, 970], [764, 1060]], 8, dd, { op: 0.75 }); for (const p of [[[786, 1070], [740, 1110], [726, 1180]], [[800, 1100], [770, 1150], [776, 1230]], [[830, 1010], [760, 1056], [716, 1130]], [[764, 1040], [700, 1084], [676, 1150]]]) { f.stroke(p, 12, dd, { op: 0.8 }); f.stroke(p.map(z => add(z, [8, -5])), 6, l, { op: 0.5 }); }
    // rust and burns where the irons are
  });
  // water sheeting off the brow
  for (const [u, v0, v1, w] of [[0.98, 0.3, 0.9, 11], [0.9, 0.5, 1.0, 9], [0.78, 0.5, 0.96, 10], [0.66, 0.45, 0.9, 8]]) { const g = [at(u, v0), at(u - 0.02, (v0 + v1) / 2), at(u - 0.03, v1)]; f.stroke(g, w, '#8fb0bf', { op: 0.5 }); f.stroke(g.map(p => add(p, [2, 0])), w * 0.35, '#eaf3f5', { op: 0.8 }); }
  // the eye: small for the size of it, low down by the corner of the mouth, sunk in folds, blind white
  { const e = [664, 1040], q = frame(e, -0.62, 1.15); for (const [r, w, op] of [[74, 11, 0.7], [58, 10, 0.8], [42, 9, 0.9]]) { f.stroke(q([[-r, 8], [-r * 0.5, -r * 0.5], [r * 0.3, -r * 0.56], [r, 2]]), w, dd, { op }); f.stroke(q([[-r * 0.9, 1], [-r * 0.46, -r * 0.62], [r * 0.3, -r * 0.7], [r * 0.9, -7]]), w * 0.55, l, { op: 0.55 }); f.stroke(q([[-r * 0.9, 12], [-r * 0.3, r * 0.46], [r * 0.5, r * 0.4], [r * 0.95, 8]]), w * 0.8, dd, { op: op * 0.85 }); }
    f.flat(q([[-38, 6], [-16, -17], [14, -18], [37, 3], [16, 17], [-14, 18]]), '#07090d'); f.part(q([[-28, 4], [-13, -14], [12, -15], [27, 2], [12, 13], [-12, 14]]), { fill: '#b9c4c4', shadow: '#5d6d74', light: '#f2f7f4', shade: 0.36, inkW: 2, inkHeavy: 2.8, cast: false, hatch: false }); f.flat(q([[-9, -9], [4, -11], [13, -2], [8, 8], [-5, 8], [-12, 0]]), '#8fa0a4', { op: 0.85 }); f.flat(q([[-3, -5], [4, -6], [7, 0], [3, 4], [-3, 3]]), '#d9e3e2', { op: 0.9 }); f.flat(q([[10, -11], [17, -8], [15, -4], [9, -6]]), '#fff'); f.part(q([[-40, 4], [-20, -23], [12, -26], [40, 0], [34, 4], [14, -12], [-14, -11], [-32, 7]]), { fill: '#3a4551', shadow: dd, light: l, shade: 0.35, inkW: 2, inkHeavy: 3.4, cast: false, hatch: false }); f.stroke(q([[30, 10], [44, 40], [40, 80]]), 5, '#8fb0bf', { op: 0.7 }); }
  // barnacles crusted on the chin and brow
  for (const [x, y, rx, ry, n] of [[1470, 730, 34, 40, 13], [1400, 380, 46, 20, 10], [1060, 384, 50, 16, 8], [1330, 800, 60, 12, 11], [900, 980, 34, 16, 6]]) V.barnacles(f, [x, y], rx, ry, n, 7, 17);

  // the Tooth, driven into the blowhole: a lip of split flesh round it
  { const p = [1244, 334], q = frame(p, 0.16, 1); f.flat(q([[-70, 8], [-46, -18], [0, -26], [48, -18], [72, 8], [40, 34], [-36, 34]]), dd, { op: 0.9 }); f.part(q([[-30, 14], [-36, -40], [-30, -120], [-14, -196], [2, -238, 1], [14, -190], [30, -110], [36, -36], [30, 16]]), { fill: '#c2b796', shadow: '#5d5239', light: '#f4edd4', shade: 0.42, maxShade: 26, inkW: 2.6, inkHeavy: 5, tex: 'mottle601', texOp: 0.3 }); clipDraw(f, q([[-30, 14], [-36, -40], [-30, -120], [-14, -196], [2, -238, 1], [14, -190], [30, -110], [36, -36], [30, 16]]), () => { for (const g of [[[-12, 0], [-12, -90], [-3, -190]], [[8, 4], [10, -70], [6, -150]], [[-24, -20], [-24, -80], [-16, -140]]]) f.stroke(q(g), 5, '#5d5239', { op: 0.75 }); f.line(q([[4, -230], [-6, -160], [8, -110], [-4, -60]]), 4, INK, { k: 0.4 }); f.stroke(q([[24, -20], [22, -90], [12, -160]]), 7, '#fffbe8', { op: 0.75 }); f.flat(q([[-50, 20], [-40, -14], [0, -4], [40, -16], [50, 20]]), '#5a3a30', { op: 0.6 }); });
    f.part(q([[-84, 20], [-62, -8], [-34, -4], [-20, 14], [0, 20], [22, 13], [36, -6], [64, -10], [86, 18], [60, 40], [0, 48], [-58, 42]]), { fill: '#5a6773', shadow: dd, light: ll, shade: 0.36, inkW: 2.4, inkHeavy: 4.4 }); for (const x of [-50, -24, 4, 30, 56]) f.stroke(q([[x, 4], [x + 4, 20], [x - 2, 36]]), 5, dd, { op: 0.75 }); }
  // its breath, what there is of it round the Tooth
  vapour(f, [[1190, 330], [1150, 240], [1180, 130], [1260, 60], [1350, 130], [1350, 240], [1300, 330]], { op: 0.55, k: 0.55, col: '#dfe8ea' });

  // =========== the harpoons. u, v where it went in; the way it leans; how much of it is left; how much rope
  f.bone('ropes');
  const H_ = [[0.13, 0.12, -2.3, 210, 1], [0.2, 0.5, -2.75, 120, 0], [0.27, 0.1, -1.95, 250, 1], [0.36, 0.34, -2.5, 150, 1], [0.43, 0.08, -2.2, 270, 1], [0.5, 0.54, -2.9, 110, 1], [0.55, 0.1, -1.8, 190, 0], [0.63, 0.3, -2.35, 230, 1], [0.7, 0.07, -2.1, 280, 1], [0.76, 0.52, -2.6, 130, 1], [0.92, 0.08, -1.95, 170, 0], [0.955, 0.42, -0.42, 190, 1], [0.985, 0.7, 0.1, 130, 1], [0.86, 0.36, -0.9, 120, 0]];
  H_.forEach(([u, v, a, L, rp], i) => { const p = at(u, v), q = frame(p, a, 1);
    // the burn round it, then the pucker, then rust run down
    clipDraw(f, body, () => { for (let k = 0; k < 2; k++) V.lichtenberg(f, add(p, rot([-10, 0], a)), a + Math.PI + (k - 0.5) * 1.2 + rnd(f, -0.2, 0.2), rnd(f, 80, 140), 4, { pale: true, col: '#a4b2b8', depth: 2, op: 0.6 }); });
    f.stroke([add(p, [-3, 6]), add(p, [2, 52]), add(p, [-4, rnd(f, 90, 150)])], 13, '#6a3a22', { op: 0.75 }); f.stroke([add(p, [4, 6]), add(p, [8, 40]), add(p, [5, 74])], 6, '#a5623a', { op: 0.7 });
    for (let k = 0; k < 8; k++) { const t = k / 8 * 6.283 + 0.3, r0 = 9, r1 = rnd(f, 22, 34); f.stroke([add(p, [Math.cos(t) * r0, Math.sin(t) * r0]), add(p, [Math.cos(t) * r1, Math.sin(t) * r1 * 0.86])], 9, k % 2 ? dd : '#7f8f9b', { op: 0.85 }); }
    const hw = 11 + (i % 3) * 1.6, wood = [[36, -hw * 0.9], [L * 0.5, -hw], [L - 14, -hw * 0.95], [L + 12, -hw * 0.5, 1], [L - 6, 0, 1], [L + 20, hw * 0.5, 1], [L - 10, hw * 0.96], [L * 0.5, hw], [36, hw * 0.9]]; f.part(q(wood), { fill: '#5f4a3a', shadow: '#1f1612', light: '#a08468', shade: 0.4, inkW: 2.2, inkHeavy: 4.2 }); clipDraw(f, q(wood), () => { for (let k = 0; k < L / 16; k++) { const x = rnd(f, 40, L), y = rnd(f, -hw, hw); f.stroke(q([[x, y], [x + 22, y + rnd(f, -2, 2)], [x + 46, y]]), 3, k % 3 ? '#1f1612' : '#a08468', { op: 0.7 }); } f.flat(q([[L * 0.72, -20], [L + 30, -20], [L + 30, 20], [L * 0.76, 20]]), '#0f0c0c', { op: 0.6 }); }); // the end scorched
    f.part(q([[-16, -7], [20, -8], [44, -hw * 1.3], [62, -hw * 1.24], [64, hw * 1.24], [44, hw * 1.3], [20, 8], [-16, 7]]), { fill: '#6b4636', shadow: '#24140f', light: '#b07a58', shade: 0.42, inkW: 2.2, inkHeavy: 4, cast: false }); for (const x of [30, 46, 56]) f.stroke(q([[x, -hw], [x + 3, 0], [x, hw]]), 3.4, '#24140f', { op: 0.8 }); // the iron, all rust
    if (rp) { const w = q([[70, 0]])[0]; for (const x of [68, 78, 88]) rope(f, q([[x, -hw * 1.2], [x + 5, 0], [x, hw * 1.2]]), 8, { col: '#8d8266' }); const e = q([[80, hw]])[0], dl = [170, 0, 260, 120, 210, 90, 0, 240, 150, 110, 280, 0, 190, 130, 0][i] || 120; void w; const s = rope(f, [e, add(e, [5, dl * 0.35]), add(e, [-3, dl * 0.7]), add(e, [4, dl])], 9.5, { col: '#8d8266', fray: true }); if (i % 3 === 0) V.kelpHang(f, s.on(0.6, 0), 70, 9, 7); drip(f, add(s.at(1).p, [0, 26]), 1.7); } });
  // a length still strung from one to the next; a glass float in its net caught on it
  { const a = add(at(0.43, 0.08), rot([90, 0], -2.2)), b = add(at(0.63, 0.3), rot([80, 0], -2.35)), m = [lerp(a, b, 0.3)[0], lerp(a, b, 0.3)[1] + 90], n = [lerp(a, b, 0.7)[0], lerp(a, b, 0.7)[1] + 96], R = rope(f, [a, m, n, b], 10, { col: '#8d8266' }), p = add(R.at(0.52).p, [0, 40]); const g = ell(p, 34, 34, 0, 18); f.part(g, { fill: '#4f7f78', shadow: '#1a302f', light: '#b7dcd2', shade: 0.42, inkW: 2.4, inkHeavy: 4.4 }); clipDraw(f, g, () => { f.flat([add(p, [8, -26]), add(p, [22, -18]), add(p, [20, -6]), add(p, [9, -12])], '#eefaf5', { op: 0.9 }); }); for (const v of [[[-34, -10], [0, -22], [34, -10]], [[-34, 10], [0, 22], [34, 10]], [[-14, -34], [-22, 0], [-14, 34]], [[14, -34], [22, 0], [14, 34]]]) { const z = v.map(t => add(p, t)); f.line(z, 5.4, INK); f.line(z, 2.8, '#8d8266'); } f.line([add(p, [0, -34]), add(p, [0, -46])], 6, '#8d8266'); }

  // sparks still jumping off three of the irons
  f.bone('arcs'); for (const i of [2, 4, 8]) { const [u, v, a, L] = H_[i], e = add(at(u, v), rot([L + 14, 0], a)); glow(f, e, 46, 46, '#f2d67a', 0.35); for (let k = 0; k < 6; k++) { const t = a + rnd(f, -1.3, 1.3), r = rnd(f, 18, 50), m = add(e, rot([r * 0.5, rnd(f, -8, 8)], t)), z = add(e, rot([r, 0], t)); f.line([e, m, z], 5, INK, { straight: true, op: 0.6 }); f.line([e, m, z], 2.6, '#f6dc84', { straight: true }); } }

  // =========== the flipper, clear of the water
  f.bone('fin'); { const p = [[600, 1290], [690, 1262], [800, 1296], [900, 1350], [980, 1412], [1010, 1450], [986, 1462], [900, 1444], [780, 1430], [670, 1410], [600, 1370]]; f.part(p, { fill: '#465260', shadow: dd, light: ll, shade: 0.36, maxShade: 34, inkW: 2.8, inkHeavy: 5.4, tex: 'mottle601', texOp: 0.3 }); clipDraw(f, p, () => { for (let i = 0; i < 4; i++) f.stroke([[650, 1300 + i * 24], [780, 1336 + i * 24], [940, 1410 + i * 13]], 7, dd, { op: 0.6 }); f.stroke([[640, 1284], [760, 1292], [880, 1348], [970, 1414]], 9, ll, { op: 0.6 }); }); V.barnacles(f, [930, 1390], 40, 24, 8, 6, 13); for (const [x, y] of [[970, 1462], [860, 1440]]) drip(f, [x, y], 2.4); }

  // =========== the sea it has shouldered up, in front
  f.bone('water');
  { const hv = [[-10, 1480], [50, 1400], [150, 1348], [250, 1372], [340, 1410], [440, 1392], [540, 1344], [640, 1352], [730, 1400], [840, 1424], [940, 1408], [1040, 1432], [1130, 1474], [1190, 1500], [1040, 1520], [820, 1536], [560, 1546], [300, 1540], [100, 1520]]; f.flat(hv, '#25323c'); const wv = hv.slice(0, 14); clipDraw(f, hv, () => { f.flat([[-20, 1560], [100, 1470], [300, 1476], [500, 1460], [760, 1480], [1000, 1478], [1200, 1510], [1200, 1580]], '#101820', { op: 0.6 }); for (let i = 0; i < 64; i++) { const k = f.r() * 12.9, j = Math.floor(k), p = lerp(wv[j], wv[j + 1], k - j), h2 = rnd(f, 30, 110), s = rnd(f, -40, 40); f.stroke([add(p, [0, 8]), add(p, [s * 0.3, h2 * 0.5]), add(p, [s, h2])], rnd(f, 4, 11), i % 3 ? '#0f171e' : '#6d8593', { op: 0.65 }); } for (let i = 0; i < 26; i++) { const p = [rnd(f, 40, 1130), rnd(f, 1440, 1530)], k = rnd(f, 24, 80); f.stroke([[p[0] - k, p[1] + 3], [p[0], p[1] - 4], [p[0] + k, p[1] + 2]], 5, i % 2 ? '#6d8593' : '#0f171e', { op: 0.7 }); } });
    foamLine(f, wv.slice(0, 5).map(p => add(p, [0, -2])), 34); foamLine(f, wv.slice(3, 9).map(p => add(p, [0, -2])), 36); foamLine(f, wv.slice(7, 13).map(p => add(p, [0, 0])), 30); }
  // spray off the crests: many thin tongues leaning their own ways, big and small together, torn at the top
  for (const [x, y, h2, le, sp, n] of [[52, 1400, 150, -90, 34, 6], [140, 1350, 230, -60, 60, 11], [215, 1362, 130, -4, 34, 6], [470, 1384, 110, -20, 40, 6], [560, 1346, 200, 26, 62, 11], [640, 1354, 130, 56, 30, 5], [860, 1420, 100, 30, 44, 7], [950, 1410, 150, 74, 46, 8], [1040, 1432, 80, 64, 36, 5]]) for (let i = 0, m = Math.ceil(n * 0.55); i < m; i++) { const t = (i + rnd(f, 0.1, 0.9)) / m * 2 - 1, k = (1 - t * t * 0.7) * rnd(f, 0.3, 1.1); jet(f, [x + t * sp, y + rnd(f, 0, 8)], h2 * k, le * k + t * 40 + rnd(f, -14, 14), rnd(f, 6, 13), i % 2 === 0 ? { col: '#7d97a2', lit: '#c5d6da' } : {}); }
  foamLine(f, [[220, 1500], [420, 1514], [640, 1504], [780, 1512]], 20, { op: 0.8 }); foamLine(f, [[900, 1530], [1080, 1522], [1260, 1510]], 14, { op: 0.75 }); foamLine(f, [[1200, 1440], [1320, 1430], [1440, 1442]], 12, { op: 0.7 });
  for (let i = 0; i < 60; i++) { const p = [rnd(f, 20, 1140), 1330 - Math.pow(f.r(), 1.8) * 230], r = rnd(f, 1.6, 6); f.flat(ell(p, r, r * 1.2, 0, 7), '#e8f0ef', { stroke: r > 3.4 ? INK : undefined, sw: 1, op: 0.9 }); }
  return tidy(f);
}
module.exports = { build: thunderWhale, heroes: [{ key: 'thunder_whale', name: 'The Thunder Whale', tier: 'ruler', w: W, h: H, flip: true, build: thunderWhale }] };
