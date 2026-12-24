// World XI, the Great Refractor, redrawn (2026-12-23). "Pointed at the heavens for three hundred years. Someone has turned it
// round." A telescope as long as a ship's mast on its iron pier, brought down from the sky and levelled at us. The pier is one
// casting: a slab bolted to the floor, a flared foot, the column, the head, a hood over it with the hoist that used to lift the
// lens. Between pier and tube stands the great toothed wheel; a crowbar is still jammed in it where someone forced it. The
// lead weight hangs under the tube on its shaft. Lightning came down the spire into the wheel and ran along the brass. The
// night assistant froze on his steps with his brow to the eyepiece, his hair on end, his scarf out on a wind that stopped.
// Bones as before: pier > tube > finder, dewcap; pier > counterweight; drive; ladder > the man; chains (the hoist's fall).
'use strict';
const Q = require('./kit_spire2');
const { E, INK, T, SK, AUR, Z, make, fist, head, relief, dense, clipDraw, edges, lock, split, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;

function greatRefractor() {
  const K = make(1121, 1600, [640, 1560], 1, 2, { grimeY: 1300 }), { f, solid, cyl, plate, rivets, snow, hoar, ice, burn } = K;
  const GY = 1560, CR = [640, 430], R0 = [310, 338], L0 = [2030, 752], ax = norm(sub(L0, R0)), nx = [-ax[1], ax[0]], tA = Math.atan2(ax[1], ax[0]), TL = E.len(sub(L0, R0)), tp = t => lerp(R0, L0, t), rad = t => 118 + 62 * t, TP = (t, v, k = 1) => add(tp(t), mul(nx, v * rad(t) * k)), RK = 0.2;
  const arc = (t, v0, v1, n = 10, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const v = v0 + (v1 - v0) * i / n; return add(TP(t, v, k), mul(ax, RK * rad(t) * k * Math.sqrt(Math.max(0, 1 - v * v)))); }), sec = (a, b, k = 1) => [...arc(b, -1, 1, 10, k).map((p, i) => (i % 10 ? p : [...p, 1])), ...arc(a, 1, -1, 10, k).map((p, i) => (i % 10 ? p : [...p, 1]))];
  const WD = norm([0.5, 0.86]), WE = add(CR, mul(WD, 640));
  f.joint('pier', [640, 1500]).joint('tube', CR, 'pier').joint('finder', tp(0.6), 'tube').joint('dewcap', tp(0.87), 'tube').joint('counterweight', CR, 'pier').joint('drive', [1050, 1540]).joint('ladder', [210, 1540]).joint('chains', [1010, 96]);

  // ================= the lead weight on its shaft, behind everything
  // the drive's rod first: it goes up behind the weight
  f.bone('drive'); cyl([1010, 1290], [880, 690], 9, 9, T.iron.map(c => mix(c, '#14161c', 0.35))); for (const u of [0.16, 0.86]) { const p = lerp([1010, 1290], [880, 690], u); cyl(add(p, [3, 14]), add(p, [-3, -14]), 15, 15, T.brass.map(c => mix(c, '#14161c', 0.25))); }
  f.bone('counterweight');
  { cyl(add(CR, mul(WD, 60)), add(CR, mul(WD, 790)), 25, 23, T.iron); const n = [-WD[1], WD[0]]; for (let i = 0; i < 9; i++) { const p = add(CR, mul(WD, 716 + i * 8)); f.line([add(p, mul(n, 23)), add(p, mul(n, -23))], 2.6, INK, { op: 0.7 }); }   // the thread at its end
    for (const [a, b, r, t] of [[470, 490, 122, T.iron], [490, 650, 100, T.lead], [650, 670, 122, T.iron], [670, 700, 50, T.brass]]) { cyl(add(CR, mul(WD, a)), add(CR, mul(WD, b)), r, r, t, { bulge: 0.1, o: { noise: 0.02 }, after: () => { for (let i = 0; i < 12; i++) { const p = add(add(CR, mul(WD, a + f.r() * (b - a))), mul(n, (f.r() - 0.5) * 2 * r)); f.stroke([p, add(p, [5, 5]), add(p, [12, 6])], 3, i % 2 ? t[4] : t[0], { op: 0.55 }); } } }); }
    const w = add(CR, mul(WD, 576)); f.line([add(w, mul(n, -40)), add(w, mul(n, 34))], 3, T.lead[4], { op: 0.8 }); for (let i = 0; i < 4; i++) { const p = add(w, mul(n, -30 + i * 20)); f.line([add(p, mul(WD, -13)), add(p, mul(WD, 11))], 4, T.lead[4], { op: 0.85 }); }   // the weight, stamped in it
    snow([[930, 846], [980, 836], [1050, 880]], 15); ice([add(add(CR, mul(WD, 640)), mul(n, 108)), add(add(CR, mul(WD, 660)), mul(n, -40)), add(add(CR, mul(WD, 640)), mul(n, -110))], 7, 26, 80); }

  // ================= the pier: slab, foot, column, head, hood
  f.bone('pier');
  { const m = o => [...o, ...o.slice().reverse().map(p => [1280 - p[0], ...p.slice(1)])];
    plate([[300, 1498], [980, 1498], [1010, 1560], [270, 1560]], T.iron, { max: 26, after: () => { for (let i = 0; i < 26; i++) { const x = 280 + f.r() * 720; f.stroke([[x, 1500], [x + 4, 1526], [x - 2, 1556]], 5, i % 2 ? T.iron[4] : '#6b4a34', { op: 0.5 }); } } });
    const o = m([[640, 150], [790, 150, 1], [806, 190], [806, 560], [780, 640], [752, 690], [748, 1140], [766, 1240], [812, 1330], [884, 1400], [900, 1440, 1], [900, 1500, 1]]);
    solid(o, [{ p: [[640, 40], [640, 640]], r: [184, 176], h: 0.8 }, { p: [[640, 600], [640, 1180], [640, 1330], [640, 1560]], r: [118, 124, 190, 300], h: 0.9 }], T.iron, { o: { step: 5, hatch: 15, hl: 34, noise: 0.025 }, after: () => {
      burn([596, 640], 1.75, 330, 10, 3);
      // mouldings, the seam down the casting, cast panel, rust weeping from the bolts
      for (const [y, h] of [[664, 176], [700, 116], [1180, 128], [1226, 142], [1400, 250]]) { f.line([[640 - h, y - 6], [640, y + 6], [640 + h, y - 6]], 13, T.iron[4], { op: 0.8 }); f.line([[640 - h, y - 14], [640, y - 2], [640 + h, y - 14]], 5, T.iron[0], { op: 0.65 }); }
      const pn = [[584, 750], [696, 750], [702, 1130], [578, 1130]]; f.flat(Z(pn), T.iron[3], { op: 0.75 }); f.line(Z([pn[3], pn[0], pn[1]]), 6, T.iron[4]); f.line(Z([pn[1], pn[2], pn[3]]), 4, T.iron[0], { op: 0.7 });
      for (const x of [500, 780]) for (let i = 0; i < 5; i++) { const y = 1432 + f.r() * 10; const q = x - 30 + i * 15; f.stroke([[q, y], [q + 2, y + 30], [q - 1, y + 40 + f.r() * 26]], 5, '#7a4c30', { op: 0.6 }); } } });
    // gussets on the foot
    for (const x of [470, 640, 810]) { const s = (x - 640) / 170; plate([[x - 12 - s * 30, 1290 + Math.abs(s) * 50], [x + 12 - s * 30, 1290 + Math.abs(s) * 50], [x + 22 + s * 40, 1498], [x - 22 + s * 40, 1498]], T.iron, { max: 10 }); }
    for (const x of [340, 430, 545, 735, 850, 940]) { plate([[x - 17, 1490], [x + 17, 1490], [x + 20, 1512], [x - 20, 1512]], T.iron, { fill: '#5a5f68' }); f.part(ell([x, 1482], 12, 11, 0, 8), { fill: T.iron[1], shadow: T.iron[4], light: T.iron[0], shade: 0.42, inkW: 2.6, inkHeavy: 5, hatch: false, cast: false }); }
    // the maker's plate, a small hatch
    plate([[590, 790], [692, 790], [692, 852], [590, 852]], T.brass, { max: 8, after: () => { for (const [y, w] of [[806, 74], [820, 56], [834, 80]]) for (let x = 641 - w / 2; x < 641 + w / 2; x += 9) f.line([[x, y - 4], [x + 3, y + 4]], 2.4, T.brass[4], { op: 0.85 }); } }); for (const p of [[597, 797], [685, 797], [597, 845], [685, 845]]) rivets(p, p, 1, 3.6, T.brass);
    plate([[596, 940], [688, 940], [692, 1090], [592, 1090]], T.iron, { max: 14 }); rivets([606, 954], [606, 1076], 4, 4.6, T.iron); f.part(ell([674, 1016], 9, 9, 0, 9), { fill: T.brass[1], shadow: T.brass[4], light: T.brass[0], shade: 0.4, inkW: 2.4, inkHeavy: 4, hatch: false, cast: false });
    // the hood
    const hd = [[452, 164], [470, 120], [540, 84], [640, 70], [740, 84], [810, 120], [828, 164]]; solid([...hd.map((p, i) => (i % 6 ? p : [...p, 1]))], [{ c: [640, 176], rx: 200, ry: 112, h: 90 }], T.iron, { after: () => { for (const x of [-120, -44, 44, 120]) f.stroke([[640 + x, 166], [640 + x * 0.92, 120], [640 + x * 0.6, 78]], 6, T.iron[4], { op: 0.75 }); } }); rivets([476, 152], [804, 152], 9, 6, T.iron);
    snow([[462, 122], [540, 82], [640, 66], [740, 82], [816, 120]], 26); ice([[456, 164], [560, 168], [640, 168]], 7, 22, 70);
    hoar([[474, 200], [480, 400], [478, 560]], 30, [0.4, 1]); hoar([[536, 760], [534, 960], [526, 1160]], 26, [0.4, 1]); hoar([[420, 1390], [500, 1330], [540, 1240]], 26, [0.3, 1]); }
  // the hoist: post, arm, brace, sheave
  { cyl([730, 96], [726, 30], 17, 15, T.iron); cyl([700, 46], [1040, 72], 15, 12, T.iron); cyl([762, 130], [910, 66], 9, 9, T.iron); f.part(ell([1010, 88], 32, 32, 0, 20), { fill: T.iron[2], shadow: T.iron[4], light: T.iron[0], shade: 0.4, maxShade: 14, inkW: 3, inkHeavy: 7, hatch: false, cast: false }); f.line([...ell([1010, 88], 24, 24, 0, 18), [1034, 88]], 4, T.iron[4], { op: 0.8 }); plate([[994, 58], [1028, 60], [1024, 108], [998, 108]], T.iron, { max: 6 }); rivets([1011, 88], [1011, 88], 1, 7, T.brass); snow([[706, 32], [860, 46], [1030, 60]], 11); ice([[780, 66], [960, 82]], 4, 18, 46); }

  // ================= the hoist's fall: chain, block, hook, and the sling it lifted the lens in
  f.bone('chains');
  K.chain([[1036, 100], [1040, 160], [1038, 214]], 15); { cyl([1038, 208], [1038, 252], 22, 20, T.iron); const h = [[1038, 250], [1038, 278], [1056, 296], [1050, 322], [1026, 324], [1016, 304]]; f.line(h, 20, INK); f.line(h, 12, T.iron[1]); f.line(h.map(p => add(p, mul(f.L, 3))), 3.4, T.iron[0]); ice([[1020, 326], [1050, 326]], 2, 24, 44); hoar([[1020, 212], [1038, 208], [1056, 212]], 12); }
  // the tail of the chain, tied off to a cleat on the pier's head
  K.chain([[986, 100], [930, 210], [846, 236], [800, 214]], 12); 

  // ================= the great wheel between pier and tube
  f.bone('pier');
  { const n = 64, R = 246, o = []; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, w = Math.PI / n; for (const [d, r] of [[-0.62, R - 18], [-0.34, R], [0.34, R], [0.62, R - 18]]) o.push([CR[0] + Math.cos(a + d * w) * r, CR[1] + Math.sin(a + d * w) * r, 1]); }
    const d = f.part(o, { fill: T.brass[2], shade: 0.1, inkW: 3, inkHeavy: 7, hatch: false, cast: false, gritOp: 0.3 });
    relief(f, d, E.bbox(o), [{ c: CR, rx: 900, ry: 900, h: 60 }, { p: Array.from({ length: 33 }, (_, i) => add(CR, rot([208, 0], i * Math.PI / 16))), r: Array(33).fill(34), h: 0.7, add: true }], T.brass, K.RO({ step: 5, hatch: 16 }));
    clipDraw(f, d, () => { const c1 = ell(CR, 178, 178, 0, 40); f.line([...c1, c1[0]], 8, T.brass[4], { op: 0.85 }); f.line(c1.slice(20, 34), 4, T.brass[0], { op: 0.8 }); for (let i = 0; i < 180; i++) { const a = i * Math.PI / 90, r = i % 5 ? 188 : i % 15 ? 196 : 206; f.line([add(CR, rot([180, 0], a)), add(CR, rot([r, 0], a))], 2, T.brass[4], { op: 0.8 }); } });
    clipDraw(f, d, () => { burn(add(CR, [-120, 160]), 1.0, 150, 8, 2); burn(add(CR, [170, 120]), 1.9, 120, 7, 2); });
    // the worm that drove it, its box cracked open, and the crowbar
    plate([[792, 606], [900, 578], [922, 664], [814, 694]], T.iron, { max: 18 }); cyl([800, 650], [908, 618], 19, 19, T.brass, { after: () => { for (let i = 0; i < 9; i++) f.stroke([[802 + i * 13, 676 - i * 4], [812 + i * 13, 646 - i * 4], [806 + i * 13, 616 - i * 4]], 4, T.brass[4]); } }); rivets([806, 622], [896, 594], 3, 6, T.iron);
    cyl([786, 594], [1010, 800], 13, 11, T.black); cyl([1010, 800], [1046, 850], 12, 5, T.black); f.line([[800, 600], [1006, 789]], 4, '#c5ccd4', { op: 0.8 }); hoar([[830, 630], [940, 732]], 12); }

  // ================= the tube
  f.bone('tube');
  { const M = { p: [tp(-0.1), tp(0.95)], r: [rad(-0.1) + 1, rad(0.95) + 1], h: 1 };
    solid(sec(0, 0.9), [M], T.brass, { o: { step: 5, hatch: 15, hl: 34, noise: 0.022 }, after: () => {
      // light thrown back from the frosted floor, tarnish run down from every seam, verdigris where it stood
      f.flat([...arc(0, 0.8, 0.96, 4), ...arc(0.9, 0.96, 0.8, 4)], '#8fb0bd', { op: 0.35 });
      for (const t of [0.12, 0.2, 0.28, 0.44, 0.52, 0.7, 0.78]) { f.line(arc(t, -1, 1), 5, T.brass[4], { op: 0.75 }); f.line(arc(t, -0.9, 0.1).map(p => add(p, mul(ax, 5))), 2.6, T.brass[0], { op: 0.6 }); rivets(add(TP(t, -0.62), mul(ax, 30)), add(TP(t, -0.62), mul(ax, 31)), 1, 5, T.brass);
        for (let i = 0; i < 9; i++) { const v = -0.7 + f.r() * 1.3, e = 0.14 + f.r() * 0.4; f.stroke(arc(t + 0.004 + (f.r() - 0.5) * 0.012, v, Math.min(1, v + e), 4), 3 + f.r() * 7, f.r() < 0.45 ? '#4f8070' : T.brass[3], { op: 0.6 }); } }
      for (let i = 0; i < 26; i++) { const t = f.r() * 0.88, v = -0.6 + f.r() * 1.3, l = 16 + f.r() * 60; f.line([TP(t, v), add(TP(t, v), mul(ax, l))], 1.6 + f.r() * 1.6, f.r() < 0.4 ? T.brass[0] : T.brass[4], { op: 0.5 }); }
      // dents
      for (const [t, v] of [[0.36, 0.1], [0.66, -0.2], [0.81, 0.35]]) { const c = TP(t, v); f.flat(ell(c, 26, 15, tA, 12), T.brass[3], { op: 0.8 }); f.stroke([add(c, [-20, 10]), add(c, [0, 17]), add(c, [20, 10])], 4, T.brass[0], { op: 0.75 }); }
      burn(TP(0.24, 0.1), tA + 0.1, 420, 11, 3); burn(TP(0.48, -0.05), tA - 0.1, 400, 10, 3); burn(TP(0.3, 0.3), tA + 0.5, 180, 7, 2); burn(TP(0.13, 0.1), tA + 3.1, 180, 7, 2); } });
    
    const ring = (t, w, k, tn) => solid(sec(t - w, t + w, k), [{ p: [tp(-0.1), tp(1)], r: [rad(-0.1) * k + 1, rad(1) * k + 1], h: 1 }], tn, { o: { step: 4, hatch: 12 }, after: () => { f.line(arc(t - w, -0.95, 0.4, 8, k).map(p => add(p, mul(ax, 6))), 3, tn[0], { op: 0.7 }); } });
    ring(0.01, 0.012, 1.08, T.brass); ring(0.36, 0.011, 1.06, T.brass); ring(0.62, 0.011, 1.06, T.brass);
    // the cradle: two iron straps and the saddle between, its bolts sheared where it was forced
    ring(0.115, 0.017, 1.1, T.iron); ring(0.262, 0.017, 1.1, T.iron); for (const t of [0.115, 0.262]) for (const v of [-0.7, -0.25, 0.25, 0.7]) { const p = add(TP(t, v, 1.1), mul(ax, RK * rad(t) * 1.1 * Math.sqrt(1 - v * v))); rivets(p, p, 1, 8, T.iron); }
    { const s = [TP(0.135, 0.2), TP(0.245, 0.2), TP(0.245, 0.92), TP(0.135, 0.92)].map((p, i) => add(p, mul(ax, i < 2 ? 22 : 6))); plate(s, T.iron, { max: 16 }); for (const [u, v] of [[0.15, 0.2], [0.85, 0.2], [0.85, 0.8]]) { const p = lerp(lerp(s[0], s[1], u), lerp(s[3], s[2], u), v); rivets(p, p, 1, 9, T.iron); } const h = lerp(lerp(s[0], s[1], 0.15), lerp(s[3], s[2], 0.15), 0.8); f.flat(ell(h, 9, 9, 0, 9), '#08080a'); for (let i = 0; i < 6; i++) f.line([add(h, [8 + i * 7, -8 + i * 3]), add(h, [40 + i * 9, -20 + i * 5])], 2.6, '#e6ecf0', { op: 0.75 }); }
    // the eyepiece end: draw tube, focus collar, the black cup
    const e0 = tp(0), e1 = add(e0, mul(ax, -92)); cyl(add(e0, mul(ax, 10)), add(e0, mul(ax, -26)), 78, 66, T.brass); cyl(e0, e1, 32, 28, T.brass); cyl(add(e0, mul(ax, -40)), add(e0, mul(ax, -58)), 41, 41, T.brass, { after: () => { for (let v = -40; v < 42; v += 6) f.line([add(add(e0, mul(ax, -40)), mul(nx, v)), add(add(e0, mul(ax, -58)), mul(nx, v))], 2, T.brass[4]); } }); cyl(e1, add(e1, mul(ax, -20)), 26, 31, T.black);
    // slow-motion rod, for the near hand
    cyl(TP(0.1, 0.86), [292, 492], 7, 6, T.iron); cyl([312, 488], [262, 498], 12, 13, T.oak);
    snow([TP(0.01, -1.05), TP(0.1, -1.06), TP(0.3, -1.04), TP(0.5, -1.03)], 24); snow([TP(0.8, -1.02), TP(0.86, -1.02)], 16); hoar([TP(0.03, -0.9), TP(0.3, -0.9), TP(0.6, -0.9), TP(0.86, -0.9)], 36, [0.1, 1]); ice([TP(0.03, 1), TP(0.3, 1), TP(0.6, 1), TP(0.86, 1)], 30, 26, 96, { wk: 0.17 }); }

  // ================= the finder, a small glass on the great one's back
  f.bone('finder');
  { const a = TP(0.52, -1.36), b = TP(0.76, -1.3); for (const u of [0.22, 0.76]) { const p = lerp(a, b, u); cyl(add(p, mul(nx, 50)), add(p, mul(nx, -4)), 11, 14, T.iron); } cyl(a, b, 27, 31, T.brass, { after: () => { for (const u of [0.3, 0.62]) f.line([add(lerp(a, b, u), mul(nx, 32)), add(lerp(a, b, u), mul(nx, -32))], 5, T.brass[4], { op: 0.8 }); } }); cyl(add(b, mul(ax, -4)), add(b, mul(ax, 50)), 38, 40, T.black); cyl(add(a, mul(ax, -34)), a, 15, 18, T.black); for (const u of [0.22, 0.76]) { const p = lerp(a, b, u); cyl(add(p, mul(ax, -9)), add(p, mul(ax, 9)), 35, 35, T.iron); } snow([add(a, mul(nx, -26)), add(lerp(a, b, 0.5), mul(nx, -29)), add(b, mul(nx, -32))], 13); ice([add(a, mul(nx, 26)), add(b, mul(nx, 30))], 7, 12, 40); }

  // ================= the dew cap, and the glass itself turned on us
  f.bone('dewcap');
  { const a = tp(0.87), b = tp(1.0), ra = rad(0.87) + 18, rb = rad(1) + 26, k = 0.33, mo = (r, dx, n = 40) => Array.from({ length: n }, (_, i) => { const t = i * 2 * Math.PI / n; return add(add(b, mul(ax, dx + Math.cos(t) * r * k)), mul(nx, Math.sin(t) * r)); });
    cyl(a, b, ra, rb, T.black, { o: { step: 5, hatch: 14 }, after: () => { for (let i = 0; i < 24; i++) { const p = add(lerp(a, b, f.r()), mul(nx, (f.r() * 1.7 - 0.9) * ra)); f.flat(ell(p, 5 + f.r() * 12, 3 + f.r() * 5, tA + f.r(), 7), f.r() < 0.5 ? '#6b4a34' : T.black[1], { op: 0.7 }); } } });
    cyl(add(a, mul(ax, -6)), add(a, mul(ax, 14)), ra + 8, ra + 8, T.brass, { bulge: 0.18 });
    f.part(mo(rb + 9, 0), { fill: T.black[1], shadow: T.black[4], light: T.black[0], shade: 0.3, maxShade: 14, inkW: 3.4, inkHeavy: 8, hatch: false, cast: false }); f.flat(mo(rb - 10, -3), '#0b0c10');
    f.part(mo(rb - 22, -14), { fill: T.brass[2], shadow: T.brass[4], light: T.brass[0], shade: 0.4, maxShade: 12, inkW: 2.6, inkHeavy: 5, hatch: false, cast: false });
    const g = mo(rb - 42, -20), d = f.part(g, { fill: '#7f9fb4', shadow: '#3d566e', light: '#d5e6ee', shade: 0.3, maxShade: 30, inkW: 2.4, inkHeavy: 4.6, hatch: false, cast: false, gritOp: 0.1 }), c = add(b, mul(ax, -20)), G = (u, v) => add(add(c, mul(ax, u * (rb - 42) * k)), mul(nx, v * (rb - 42)));
    // what it holds: the green sky it was turned from, upside down; frost from the rim; the crack
    clipDraw(f, d, () => { for (const [y, h, col, op] of [[0.35, 0.4, '#2c4a5c', 0.8], [0.02, 0.2, '#4fae92', 0.75], [-0.1, 0.13, '#a6ecd0', 0.8], [0.52, 0.12, '#3f8f7c', 0.7]]) f.flat([G(-1.2, y - h), G(-0.4, y - h * 0.3), G(0.3, y - h * 1.1), G(1.2, y - h * 0.4), G(1.2, y + h * 0.5), G(0.4, y + h * 0.2), G(-0.3, y + h), G(-1.2, y + h * 0.4)], col, { op });
      f.flat(Z([G(-0.5, -0.86), G(0.1, -0.95), G(0.24, -0.42), G(-0.36, -0.34)]), '#f3fafc', { op: 0.75 }); f.line([G(-0.14, -0.96), G(-0.02, -0.3)], 5, '#7f9fb4', { op: 0.9 });
      for (let i = 0; i < 150; i++) { const t = f.r() * 6.28, r = 1.02 - Math.pow(f.r(), 2) * 0.42, p = G(Math.cos(t) * r, Math.sin(t) * r); f.stroke([p, lerp(p, c, 0.08 + f.r() * 0.1), lerp(p, c, 0.16 + f.r() * 0.18)], 2.4 + f.r() * 2.6, f.r() < 0.7 ? '#ffffff' : '#c4d8e2', { op: 0.85 }); }
      const cr = Q.jag(f, [G(-0.55, -1), G(-0.05, -0.36), G(0.12, 0.2), G(0.62, 1)], 7, 20); f.line(Z(cr), 6.4, '#13212c'); f.line(Z(cr.map(p => add(p, [3, -2]))), 2.4, '#ffffff'); for (const [i, u, v] of [[3, 0.9, -0.5], [6, -0.9, 0.3], [9, 0.8, 0.2], [11, -0.5, 0.86]]) { const j = Q.jag(f, [cr[Math.min(cr.length - 2, i)], G(u, v)], 5, 16); f.line(Z(j), 3.6, '#1c2f3c', { op: 0.9 }); f.line(Z(j.map(p => add(p, [2, -2]))), 1.6, '#ffffff', { op: 0.9 }); } });
    snow([add(a, mul(nx, -ra - 6)), add(lerp(a, b, 0.5), mul(nx, -(ra + rb) / 2 - 2)), add(b, mul(nx, -rb - 8))], 24); ice([add(a, mul(nx, ra)), add(b, mul(nx, rb + 6)), add(add(b, mul(nx, rb * 0.8)), mul(ax, rb * k * 0.6))], 11, 36, 120, { wk: 0.17 }); }

  // ================= the clockwork that turned it with the stars, stopped
  f.bone('drive');
  {
    plate([[1190, 1286], [1226, 1266], [1226, 1530], [1190, 1556]], T.oak, { max: 14, grain: [0, 1] }); plate([[900, 1286], [936, 1266], [1226, 1266], [1190, 1286]], T.oak, { max: 8, grain: [1, 0], fill: T.oak[1] }); plate([[900, 1286], [1190, 1286], [1190, 1556], [900, 1556]], T.oak, { max: 20, grain: [0, 1] });
    const gl = Z([[930, 1314], [1160, 1314], [1160, 1512], [930, 1512]]), d = f.part(gl, { fill: '#151d26', shade: 0.2, inkW: 3, inkHeavy: 6, hatch: false, cast: false }); clipDraw(f, d, () => { const gear = (c, r, n, t) => { const o = []; for (let i = 0; i < n * 2; i++) for (const s of [-0.3, 0.3]) o.push([...add(c, rot([i % 2 ? r : r * 0.86, 0], (i + s) * Math.PI / n)), 1]); f.part(o, { fill: t[1], shadow: t[4], light: t[0], shade: 0.4, maxShade: 9, inkW: 2.2, inkHeavy: 4, hatch: false, cast: false }); f.line([...ell(c, r * 0.6, r * 0.6, 0, 16), add(c, [r * 0.6, 0])], 4, t[3]); f.flat(ell(c, r * 0.14, r * 0.14, 0, 8), INK); for (let i = 0; i < 4; i++) f.flat(ell(add(c, rot([r * 0.38, 0], i * 1.57 + 0.4)), r * 0.13, r * 0.13, 0, 8), '#151d26'); }; gear([1000, 1390], 58, 18, T.brass); gear([1086, 1440], 46, 15, T.brass); gear([1112, 1356], 32, 11, T.iron);
      // the governor: two brass balls thrown out and frozen there
      f.line([[974, 1506], [974, 1446]], 7, T.iron[1]); for (const s of [-1, 1]) { f.line([[974, 1450], [974 + s * 30, 1478]], 5, T.iron[1]); f.part(ell([974 + s * 30, 1482], 11, 11, 0, 10), { fill: T.brass[1], shadow: T.brass[4], light: T.brass[0], shade: 0.4, inkW: 2, inkHeavy: 3.4, hatch: false, cast: false }); }
      f.flat(Z([[930, 1314], [1020, 1314], [930, 1450]]), '#dcebf2', { op: 0.35 }); f.flat(Z([[1080, 1512], [1160, 1400], [1160, 1512]]), '#dcebf2', { op: 0.22 }); const j = Q.jag(f, [[1160, 1330], [1100, 1380], [1080, 1460], [1030, 1512]], 6, 16); f.line(Z(j), 4, '#0a0f14'); f.line(Z(j.map(p => add(p, [2, -2]))), 2, '#ffffff'); }); hoar([[936, 1320], [930, 1420], [936, 1506]], 26, [0.6, 0.6]); hoar([[936, 1506], [1050, 1510], [1150, 1506]], 24, [0.1, -1]); hoar([[1150, 1320], [1156, 1400]], 18, [-0.7, 0.5]);
    burn([1000, 1290], 1.2, 120, 6, 2); for (const p of [[912, 1298], [1178, 1298], [912, 1544], [1178, 1544]]) rivets(p, p, 1, 5, T.brass); snow([[904, 1284], [1000, 1274], [1110, 1270], [1216, 1266]], 20); ice([[905, 1298], [1185, 1298]], 5, 12, 34); }

  // ================= the observing steps
  f.bone('ladder');
  { const a0 = [84, 1536], a1 = [356, 1536], b0 = [134, 936], b1 = [318, 936]; for (const [a, b] of [[[150, 1510], [170, 940]], [[402, 1510], [352, 940]]]) cyl(a, b, 13, 12, T.oak.map(c => mix(c, '#14161c', 0.45))); for (let i = 1; i < 4; i++) cyl(lerp([150, 1510], [170, 940], i / 4), lerp([402, 1510], [352, 940], i / 4), 8, 8, T.oak.map(c => mix(c, '#14161c', 0.5)));
    for (let i = 1; i < 7; i++) { const a = lerp(a0, b0, i / 7), b = lerp(a1, b1, i / 7); plate([add(a, [-4, -9]), add(b, [4, -9]), add(b, [22, -24]), add(a, [14, -24])], T.oak, { grain: [1, 0], fill: T.oak[1], max: 4 }); plate([add(a, [-4, -9]), add(b, [4, -9]), add(b, [4, 9]), add(a, [-4, 9])], T.oak, { grain: [1, 0], max: 7 }); f.flat(ell(lerp(a, b, 0.5), 46, 5, 0, 12).map(p => add(p, [6, -15])), T.oak[0], { op: 0.6 }); if (i % 2) hoar([add(a, [10, -16]), add(b, [0, -16])], 10, [0.1, 1], { n: 0.5 }); }
    for (const [a, b] of [[a0, b0], [a1, b1]]) { const w = 15; plate([add(a, [-w, 0]), add(b, [-w + 2, 0]), add(b, [w - 2, 0]), add(a, [w, 0])], T.oak, { grain: norm(sub(b, a)), max: 9 }); f.part(ell(add(a, [0, 6]), 19, 19, 0, 14), { fill: T.iron[2], shadow: T.iron[4], light: T.iron[0], shade: 0.42, inkW: 2.8, inkHeavy: 6, hatch: false, cast: false }); rivets(add(a, [0, 6]), add(a, [0, 6]), 1, 5, T.brass); }
    plate([[96, 922], [346, 922], [384, 896], [138, 896]], T.oak, { grain: [1, 0], fill: T.oak[1], max: 6 }); plate([[96, 922], [346, 922], [346, 948], [96, 948]], T.oak, { grain: [1, 0], max: 9 }); rivets([110, 935], [332, 935], 4, 4, T.iron); ice([[98, 948], [344, 948]], 9, 14, 50); }

  // ================= the night assistant
  const FY = 906, H = 104, HC = [168, 306], hA = tA + 0.04, HF = frame(HC, hA, H), Pv = [150, 610], SN = [142, 402], EN = [190, 500], WN = [270, 494], SF = [180, 398], EF = [262, 436], WF = [268, 366], HN = [140, 618], KN = [168, 756], AN = [146, 874], HF_ = [168, 614], KF = [212, 750], AF = [212, 874];
  f.joint('pelvis', Pv, 'ladder').joint('torso', [150, 580], 'pelvis').joint('head', [150, 362], 'torso').joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n').joint('thigh_f', HF_, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f').joint('scarf', [138, 376], 'torso').joint('board', [120, 560], 'torso');
  const HO = { step: 2.6, hatch: 9, hl: 18, hw: 1.6 }, man = (o, m, t, open, x = {}) => solid(o, m, t, Object.assign({ open, iw: 1.2, ih: 2.6, o: HO, weave: 0.12 }, x));
  const leg = (h, k, a, dk, n) => { const t = T.black.map(c => mix(c, '#5a5140', 0.25)).map(c => mix(c, '#0c0d12', dk)), u = norm(sub(h, k)), v = norm(sub(a, k)); const o = [[h[0] - 34, h[1]], [h[0] + 34, h[1]], [k[0] + 30, k[1] - 30], [k[0] + 25, k[1] + 14], [a[0] + 24, a[1] - 40], [a[0] + 20, a[1] - 14], [a[0] - 20, a[1] - 14], [a[0] - 28, a[1] - 50], [k[0] - 26, k[1] + 20], [k[0] - 30, k[1] - 30]];
      split(f, () => man(o, [{ p: [h, k, a], r: [36, 28, 24], h: 1 }, ...[[k, 12], [add(k, [0, 22]), 9], [add(a, [0, -44]), 9]].map(([c, r], i) => ({ p: [add(c, [-28, -6]), add(c, [0, 6]), add(c, [28, -8])], r: [r * 0.5, r * 0.7, r * 0.5], h: 0.8, add: true, k: i % 2 ? -1 : 1 }))], t, p => p[1] < h[1] + 8), [[`thigh_${n}`, side(k, u, 30)], [`shin_${n}`, side(k, v, 30)]]);
      f.bone(`foot_${n}`); const b = T.leather.map(c => mix(c, '#0c0d12', dk)); man([[a[0] - 25, a[1] - 44], [a[0] + 24, a[1] - 46], [a[0] + 24, a[1] - 6], [a[0] + 50, a[1] + 8], [a[0] + 66, a[1] + 20], [a[0] + 64, FY, 1], [a[0] - 28, FY, 1], [a[0] - 30, a[1] + 8]], [{ p: [add(a, [0, -50]), a, add(a, [0, 14])], r: [25, 25, 26], h: 1 }, { p: [add(a, [0, 10]), add(a, [54, 20])], r: [24, 14], h: 1 }], b, null, { weave: 0, after: () => { for (let i = 0; i < 4; i++) f.line([add(a, [6, -30 + i * 9]), add(a, [25, -34 + i * 10])], 2.4, T.leather[4]); } }); hoar([add(a, [-10, -46]), add(a, [20, -48])], 9); f.line([[a[0] - 28, FY - 6], [a[0] + 64, FY - 6]], 3, '#0b0a0a', { op: 0.7 }); };
  leg(HF_, KF, AF, 0.35, 'f');
  // far arm: up under the tube to the focusing collar
  split(f, () => man([[158, 392], [186, 378], [214, 396], [244, 414], [262, 412], [256, 392], [284, 388], [292, 430], [276, 460], [244, 460], [206, 440], [176, 420]], [{ p: [SF, EF], r: [24, 21], h: 1 }, { p: [EF, WF], r: [21, 16], h: 1 }, ...[[[232, 412], [240, 430], [234, 452]], [[252, 414], [262, 432], [262, 458]], [[262, 412], [276, 420], [290, 416]]].map((p, i) => ({ p, r: [4, 6, 4], h: 0.8, add: true, k: i % 2 ? -1 : 1 }))], T.slate.map(c => mix(c, '#141a24', 0.35)), p => p[0] < 176), [['upperarm_f', side(EF, norm(sub(SF, EF)), 22)], ['forearm_f', side(EF, norm(sub(WF, EF)), 22)]]);
  f.bone('hand_f'); require('./kit_fist').regrasp(f, [[268, 394], [262, 366], -1.35, 32, { thumb: true }], [268, 394], [262, 366], -0.15, 32, SK, { side: 'r', view: 'palm', el: EF, name: 'refractor f', bow: 0, mouth: [[292, 401], [252, 403]], auto: true }); f.bone('forearm_f'); require('./kit_fist').aside(f, () => man([[249, 393], [270, 389], [291, 391], [293, 408], [271, 413], [250, 410]], [{ p: [[250, 401], [292, 400]], r: [11, 11], h: 1 }], T.black.map(c => mix(c, '#141a24', 0.15)), null), 0); f.bone('hand_f');
  leg(HN, KN, AN, 0, 'n');
  // the coat: quilted, belted, split skirts; frost on the side the wind came from
  f.bone('torso');
  { const o = [[128, 366], [168, 362], [192, 384], [204, 430], [202, 500], [196, 560], [208, 620], [226, 716, 1], [206, 706], [186, 728, 1], [170, 700, 1], [150, 734], [126, 722], [108, 740, 1], [84, 724], [92, 640], [104, 570], [94, 500], [90, 440], [100, 392]];
    man(o, [{ p: [[150, 390], [146, 480], [150, 570]], r: [56, 58, 50], h: 1 }, { p: [[150, 570], [152, 740]], r: [52, 78], h: 0.9 }, ...[[[178, 590], [190, 650], [206, 712]], [[150, 596], [150, 660], [148, 726]], [[124, 590], [112, 660], [100, 728]]].map(p => ({ p, r: [4, 8, 10], h: 0.9, add: true })), ...[[[164, 594], [172, 650], [178, 712]], [[138, 594], [130, 660], [126, 728]]].map(p => ({ p, r: [4, 7, 9], h: 0.9, add: true, k: -1 }))], T.slate, p => p[1] < 374, { after: () => { for (let y = 400; y < 560; y += 26) f.line([[84, y - 4], [146, y + 8], [210, y - 2]], 2.2, T.slate[4], { op: 0.75 }); for (let x = -2; x < 5; x++) f.line([[110 + x * 26, 380], [106 + x * 27, 470], [112 + x * 26, 566]], 1.8, T.slate[4], { op: 0.6 }); f.stroke([[178, 372], [188, 470], [182, 570], [196, 700]], 3.4, INK, { op: 0.8 }); for (let i = 0; i < 4; i++) rivets([194 - (i > 1 ? 3 : 0), 420 + i * 40], [194, 420 + i * 40], 1, 4.4, T.brass); } });
    solid([[96, 560], [150, 572], [202, 558], [204, 580], [150, 594], [96, 582]], [{ p: [[96, 571], [150, 583], [204, 569]], r: [13, 13, 13], h: 1 }], T.leather, { iw: 1.2, ih: 2.6, o: HO }); plate([[172, 562], [194, 558], [196, 584], [174, 588]], T.brass, { max: 5, iw: 1.2, ih: 2.4 });
    hoar([[104, 398], [96, 470], [106, 550]], 18, [0.4, 1]); hoar([[96, 600], [88, 690]], 16, [0.3, 1]); ice([[92, 730], [150, 732], [204, 712]], 7, 12, 34); burn([172, 392], 1.4, 120, 5, 2);
    // a dark lantern at the belt, its shutter closed
    plate([[106, 602], [140, 604], [140, 654], [106, 652]], T.black, { max: 8, iw: 1.2, ih: 2.6 }); plate([[112, 590], [134, 591], [140, 604], [106, 602]], T.black, { max: 4, iw: 1.2, ih: 2.4 }); f.line([[112, 616], [134, 617], [134, 642], [112, 641], [112, 616]], 2, T.black[0], { op: 0.8 }); f.line([[114, 590], [122, 574], [132, 590]], 3.4, INK); }
  f.bone('board');
  { const b = [[60, 566], [112, 552], [124, 628], [74, 644]]; f.line([[134, 420], [104, 500], [88, 562]], 5, INK); f.line([[134, 420], [104, 500], [88, 562]], 2.6, T.leather[1]); plate(b, T.oak, { grain: [0.2, 1], iw: 1.2, ih: 2.6, max: 6 }); plate([[66, 574], [108, 562], [118, 622], [78, 634]], ['#ffffff', '#e4e0d2', '#cfc9b8', '#8f8a7e', '#4a463e'], { iw: 1, ih: 1.8, max: 5 }); for (let i = 0; i < 5; i++) f.line([[74 + i * 2, 584 + i * 9], [100 + i * 2 - (i === 4 ? 14 : 0), 576 + i * 9]], 1.7, '#2a2a30', { op: 0.85 }); ice([[76, 644], [122, 628]], 3, 8, 20); }
  // the scarf, out on the wind
  f.bone('scarf');
  man([[166, 356], [176, 372], [160, 390], [126, 388], [104, 392], [76, 374], [51, 382], [21, 366, 1], [30, 360], [15, 350, 1], [28, 346], [18, 334, 1], [48, 340], [74, 334], [104, 354], [130, 352]], [{ p: [[170, 372], [126, 370], [102, 373], [74, 354], [47, 361], [21, 350]], r: [20, 20, 20, 21, 21, 16], h: 1 }, ...[[[64, 336], [70, 356], [64, 378]], [[97, 350], [103, 372], [97, 394]], [[120, 352], [128, 370], [122, 390]]].map(p => ({ p, r: [5, 7, 5], h: 0.8, add: true, k: -1 }))], ['#e9d9bd', '#b9745c', '#8a4a3e', '#55302c', '#2c1a1c'], null, { after: () => { for (const x of [32, 41, 83, 89]) f.stroke([[x, 330], [x + 6, 356], [x, 388]], 4, '#e2d2b4', { op: 0.65 }); } }); hoar([[28, 340], [64, 336], [104, 354], [130, 354]], 10, [0.2, 1]); ice([[42, 380], [93, 390], [122, 390]], 5, 10, 26);
  // his head at the glass
  f.bone('head');
  { solid([[136, 340], [176, 344], [178, 384], [132, 384]], [{ p: [[154, 330], [156, 390]], r: [23, 24], h: 1 }], [SK.h, SK.l, SK.b, SK.s, SK.d], { open: () => true, o: HO });
    head(f, HF, SK, { relief: { step: 1.8 }, eye: 'shut', gaunt: 0.7, brow: 1, browCol: '#8f8d88', age: 1.1, nose: [-0.01, 0.0], wide: 0.2, open: 0.12, mouth: '#241c22', over: () => { burn(HF([[0.24, -0.26]])[0], 2.9, 40, 2.4, 1); } });
    // the hair, standing where the strike left it, each lock iced
    for (let i = 0; i < 34; i++) { const t = i / 33, a = -3.05 + t * 2.0 + (f.r() - 0.5) * 0.2, p = HF([[Math.cos(a) * 0.4 - 0.06, Math.sin(a) * 0.44 - 0.08]])[0], d = norm(rot([Math.cos(a) * 0.75 - 0.1, Math.sin(a) - 0.25], hA)), l = 30 + f.r() * 34; lock(f, p, d, l, 10 + f.r() * 5, (f.r() - 0.5) * 12, ['#6e6a66', '#4a4644', '#8f8b86', '#34302f'][i % 4], 1.8); if (i % 4 === 0) f.stroke([add(p, mul(d, l * 0.55)), add(p, mul(d, l * 1.02))], 4, '#f3f9fa', { op: 0.9 }); }
    for (let i = 0; i < 12; i++) lock(f, HF([[-0.4 + f.r() * 0.2, -0.1 + f.r() * 0.34]])[0], norm(rot([-0.7, 0.7], hA)), 18, 8, 3, i % 2 ? '#4a4644' : '#6e6a66', 1.6);
    hoar(HF([[0.02, 0.4], [0.2, 0.48], [0.36, 0.44]]), 9, [0, 1]); ice(HF([[0.1, 0.48], [0.36, 0.48]]), 3, 8, 20); snow([HF([[0.3, -0.3]])[0], HF([[0.42, -0.2]])[0], add(HF([[0.44, -0.16]])[0], [14, -4])], 8); }
  // near arm, down to the slow-motion rod
  split(f, () => man([[112, 404], [130, 382], [156, 384], [172, 408], [184, 446], [206, 472], [240, 474], [262, 478], [264, 512], [236, 518], [196, 524], [168, 512], [148, 480], [122, 440]], [{ p: [SN, EN], r: [31, 26], h: 1 }, { p: [EN, WN], r: [26, 18], h: 1 }, ...[[[156, 494], [176, 486], [194, 466]], [[166, 510], [188, 498], [206, 474]], [[146, 470], [164, 458], [182, 442]], [[222, 520], [228, 500], [226, 476]]].map((p, i) => ({ p, r: [4, 6, 4], h: 0.85, add: true, k: i % 2 ? -1 : 1 }))], T.slate, p => p[1] < 392 && p[0] < 165, { after: () => { for (let i = 0; i < 3; i++) f.line([[118 + i * 12, 426 + i * 26], [150 + i * 8, 420 + i * 24], [180 + i * 8, 412 + i * 24]], 2, T.slate[4], { op: 0.6 }); } }), [['upperarm_n', side(EN, norm(sub(SN, EN)), 27)], ['forearm_n', side(EN, norm(sub(WN, EN)), 27)]]);
  f.bone('forearm_n'); man([[248, 474], [270, 476], [272, 512], [250, 516]], [{ p: [[250, 495], [272, 494]], r: [21, 21], h: 1 }], T.black, null); ice([[180, 522], [240, 518]], 4, 12, 34); f.bone('upperarm_n'); hoar([[116, 420], [124, 392], [146, 382]], 14, [0.2, 1]);
  f.bone('hand_n'); require('./kit_fist').regrasp(f, [[268, 494], [290, 494], 0.15 + Math.PI / 2, 33], [268, 494], [292, 494], 0.15 + Math.PI / 2, 33, SK, { side: 'l', el: EN, name: 'refractor n', mouth: [[263.4, 471.1], [266.9, 515.1]], auto: true });

  f.bone('root'); f.flat([[60, 1562], [300, 1554], [1000, 1552], [1240, 1558], [1330, 1568], [1000, 1580], [300, 1582], [40, 1574]], '#141a26', { op: 0.45 });
  return f;
}
module.exports = { heroes: [{ key: 'the_great_refractor', name: 'The Great Refractor', tier: 'ruler', w: 2200, h: 1600, flip: true, build: greatRefractor }] };
