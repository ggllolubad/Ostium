// World X, the Hive Drone, redrawn 2026-12-23. "It feeds the hive. Everything feeds the hive." A drone bee as drones are: no sting, a blunt
// barrel of a tail, a chest like a fur muff, and eyes so large they meet on the crown of its head. It hangs under wings too small for it
// with all six legs wrapped round a ball of venom-green nectar in a skin of wax; things have been caught in it. Hind shins clotted with
// pollen. The strike ran down its chest and burnt the fur off to the hide. Between two plates of the tail the hive has begun on it too.
// Bones as before: body > head, abdomen, nectar, wing_n/f, leg_n1..3, leg_f1..3. Drawn facing right.
'use strict';
const H = require('./kit_hiveA');
const { E, INK, T, F3, fr, rnd, kk, clipDraw } = H;
const { add, sub, mul, lerp, rot, mix, ell, norm } = E;
const FUR = ['#b9b1b9', '#7d7580', '#524c58', '#322e3a', '#19171e'], GRN = ['#d9dca0', '#a0a45a', '#70783a', '#434b25', '#1e2413'];

function hiveDrone() {
  const K = H.kit(1007, 820, [300, 790], 1, 0.9), { f } = K, GY = 790, t = T.chit;
  const T0 = [332, 410], NK = [390, 424], PT = [276, 424], WR = [322, 356], BC = [304, 560];
  const LN = [[[374, 452], [388, 470], [414, 506], [378, 552], [342, 572]], [[336, 466], [340, 486], [362, 530], [322, 580], [288, 598]], [[298, 462], [288, 482], [240, 512], [246, 566], [276, 596]]];
  const LF = [[[364, 446], [380, 462], [398, 500], [366, 534], [336, 530]], [[326, 456], [334, 476], [386, 520], [364, 580], [340, 604]], [[288, 454], [274, 474], [222, 500], [226, 548], [252, 578]]];
  f.joint('body', T0, null).joint('head', NK, 'body').joint('abdomen', PT, 'body').joint('nectar', BC, 'body').joint('wing_f', add(WR, [-6, -4]), 'body').joint('wing_n', WR, 'body');
  LN.forEach((J, i) => f.joint('leg_n' + (i + 1), J[0], 'body')); LF.forEach((J, i) => f.joint('leg_f' + (i + 1), J[0], 'body'));
  H.shadow(K, 296, GY + 1, 138, 8); { f.flat([[270, GY], [286, GY - 6], [312, GY - 6], [330, GY], [300, GY + 4]], T.ven[3]); f.stroke([[284, GY - 3], [300, GY - 5], [316, GY - 2]], 3, T.ven[0], { op: 0.8 }); }

  f.bone('wing_f'); H.wing(K, add(WR, [-14, 0]), -2.76, 118, -1, { hind: true, far: true, k: 3 }); H.wing(K, add(WR, [-8, -4]), -2.42, 176, -1, { far: true, k: 1, tears: [[0.6, 0.09]] });
  LF.forEach((J, i) => { f.bone('leg_f' + (i + 1)); H.leg(K, J, 17, { t: T.chitF, hair: 8, joints: 5 }); });

  // ---- the tail: a barrel of six plates, blunt, each with its fringe of pile; swollen, and between the third and fourth a split
  f.bone('abdomen');
  const R = F3.rib([[284, 420], [250, 424], [206, 440], [160, 466], [126, 496], [112, 512]], [34, 60, 70, 66, 46, 22], 10), us = [0, 0.2, 0.4, 0.59, 0.76, 0.9, 1];
  const G = H.lapped(K, R, us, { dv: -1, wrap: -0.42, bow: 0.3, t, st: T.chitF, hair: 0, pits: 40, gloss: 0.45, bellySpot: T.venF });
  // pile: a band of hair at the front of each plate, lying back over it
  for (let i = 0; i < 6; i++) { const u0 = us[i], w = us[i + 1] - u0, pal = i < 4 ? GRN : FUR; for (let k = 0; k < 74; k++) { const v = rnd(f, -0.46, 1.03), u = (i ? G.ue(i - 1, v) : 0.02) + w * rnd(f, 0.02, i < 4 ? 0.3 : 0.5), p = G.D(u, v), z = R.at(Math.min(1, u)), d = norm(add(z.d, mul(z.n, v > 0.8 ? -0.7 : (f.r() - 0.5) * 0.5))), li = v > 0.72 ? 0 : v > 0.35 ? 1 : v > 0 ? 2 : 3; H.lock(f, p, d, rnd(f, 9, 17), rnd(f, 3, 4.6), rnd(f, -2, 2), pal[Math.max(0, Math.min(4, li + (f.r() < 0.3 ? 1 : f.r() < 0.3 ? -1 : 0)))], f.r() < 0.55 ? 1.2 : 0); } }
  for (let k = 0; k < 34; k++) { const v = rnd(f, -0.9, 0.95), p = R.on(rnd(f, 0.93, 1), -v); H.lock(f, p, norm(rot(R.at(1).d, rnd(f, -0.5, 0.5) - v * 0.6)), rnd(f, 12, 22), 4, rnd(f, -3, 3), FUR[v > 0.4 ? 1 : 3], 1.1); }   // the tail's tuft: no sting
  // the split: the skin between two plates has gone, and something fat is looking for the way out
  { const at = (u, v) => G.D(0.6 + u, v), q = [[...at(-0.012, 0.62), 1], [...at(0.022, 0.5), 1], at(0.008, 0.44), [...at(0.05, 0.3), 1], at(0.02, 0.22), [...at(0.062, 0.06), 1], at(0.026, -0.02), [...at(0.036, -0.2), 1], [...at(0.0, -0.34), 1], at(-0.02, -0.1), at(-0.02, 0.14), at(-0.018, 0.34)]; f.flat(q, '#1a1016', { stroke: INK, sw: 2 }); f.stroke([at(0.014, 0.44), at(0.03, 0.24), at(0.036, 0.0)], 3, T.ven[2]);
    const h = at(0.0, 0.16); H.grub(K, [add(h, [-20, 52]), add(h, [-21, 34]), add(h, [-14, 14]), add(h, [0, 3])], 9.4, { n: 7 }); H.grub(K, [add(h, [-1, 30]), add(h, [3, 20]), add(h, [12, 14])], 6.4, { n: 5 }); f.stroke([at(-0.018, 0.5), at(-0.03, 0.1), at(-0.014, -0.3)], 5, INK, { op: 0.85 }); f.stroke([at(0.0, -0.34), add(at(0.0, -0.34), [1, 12]), add(at(0.0, -0.34), [0, 24])], 3, T.ven[1]); }

  // ---- the chest: a muff of fur, the collar green, burnt to the hide in one long track
  f.bone('body');
  K.shell([[388, 440], [366, 466], [330, 474], [294, 466], [276, 444], [300, 436]], [{ c: [332, 440], rx: 56, ry: 36, h: 30 }], T.chitF, { ih: 3 });
  const th = [[394, 392], [380, 362], [350, 344], [312, 344], [280, 362], [264, 394], [266, 430], [286, 454], [320, 462], [356, 458], [384, 440], [396, 416]];
  const green = p => p[0] > 356 + Math.abs(p[1] - 400) * 0.14 + Math.sin(p[1] * 0.2) * 4 || (p[0] < 292 + Math.sin(p[1] * 0.17) * 4 && p[1] < 420);
  H.furMass(f, th, { pal: FUR, palAt: p => green(p) ? GRN : FUR, flow: p => norm([-1.0, (p[1] - 384) * 0.012 + 0.32]), lie: [1, -0.2], edge: 15, edgeGap: 9, len: 21, w: 6.4, gap: 7.6, cap: 88, ink: 1.4, look: { inkW: 1.5, inkHeavy: 3.4, fill: FUR[2], shadow: FUR[4], light: FUR[1] } });
  { const q = [[352, 356, 1], [344, 372], [352, 384], [338, 400], [342, 420], [328, 436], [332, 450, 1], [318, 442], [324, 424], [316, 410], [328, 392], [322, 378], [336, 362]]; f.flat(q, '#15111a', { stroke: INK, sw: 1.4 }); clipDraw(f, q, () => { f.stroke([[342, 362], [332, 390], [328, 420], [324, 446]], 9, '#4b3a4c', { op: 0.9 }); f.stroke([[346, 366], [336, 392]], 3, '#8d7f98', { op: 0.8 }); }); K.burn([344, 360], 1.85, 104, 3.4, 2); for (let i = 0; i < 22; i++) { const z = q[Math.floor(f.r() * q.length)], s = z[0] > 334 ? 1 : -1; f.stroke([[z[0], z[1]], add(z, [s * rnd(f, 3, 8), rnd(f, -5, 1)])].map(v => v.slice(0, 2)), 2.2, '#0f0c12'); } }

  // ---- the nectar: wax skin, light coming through it from behind, a blowfly and pollen drowned in it, drips
  f.bone('nectar');
  { const b = [[258, 548], [266, 520], [290, 506], [320, 506], [346, 522], [356, 550], [350, 584], [328, 606], [300, 614], [272, 602], [258, 578]], M = [{ c: [306, 560], rx: 52, ry: 55, h: 44 }];
    K.solid(b, M, ['#eef3b4', '#b6c566', '#829646', '#55692c', '#2c3a18'], { iw: 1.7, ih: 3.6, o: { th: [0.97, 0.76, 0.44, 0.14], hatch: 0 }, after: () => {
      f.flat([[262, 566], [272, 592], [296, 606], [322, 602], [344, 582], [330, 590], [304, 594], [282, 584]], '#dfe88e', { op: 0.55 }); f.flat([[272, 580], [292, 597], [318, 598], [334, 588], [312, 591], [290, 586]], '#f7fac8', { op: 0.65 });   // light through it
      { const c = [318, 566]; f.flat(ell(c, 12, 7, 0.5, 10), '#2f3d1c', { op: 0.75 }); f.flat(ell(add(c, [9, 6]), 5, 4.4, 0, 8), '#28331a', { op: 0.8 }); f.flat([add(c, [-2, -4]), add(c, [-16, -14]), add(c, [-20, -6]), add(c, [-8, 1])], '#5c7236', { op: 0.75 }); for (const [x, y] of [[-6, 12], [2, 14], [8, 16]]) f.line([add(c, [x * 0.5, 5]), add(c, [x, y])], 1.3, '#2f3d1c', { op: 0.7 }); }
      for (let i = 0; i < 16; i++) f.flat(ell([rnd(f, 270, 344), rnd(f, 520, 600)], rnd(f, 1.4, 2.8), rnd(f, 1.2, 2.2), 0, 6), i % 2 ? '#eef0b0' : '#5f7232', { op: 0.8 });
      // the skin: wax drawn up and pinched at the top, its folds running down and dying out
      for (const l of [[[304, 508], [296, 526], [276, 544]], [[310, 508], [312, 530], [306, 548]], [[316, 510], [330, 526], [346, 548]], [[300, 508], [280, 518], [264, 536]]]) { f.stroke(l, 4, '#4a5c26', { op: 0.6 }); f.stroke(l.map(q => add(q, [2.4, 0.6])), 2, '#f2f5c4', { op: 0.7 }); }
      f.flat([[322, 522], [338, 530], [345, 546], [340, 550], [332, 538], [320, 530]], '#ffffff', { op: 0.85 }); f.flat(ell([344, 560], 2.4, 5, 0.1, 7), '#fff', { op: 0.75 }); } });
    H.venom(K, [306, 612], 6, 12); f.stroke([[284, 606], [283, 618], [284, 628]], 4.4, T.ven[1]); f.flat(ell([284, 652], 3.4, 5.6, 0, 8), T.ven[1], { stroke: INK, sw: 1 }); f.flat(ell([285, 650], 1, 2, 0, 5), '#f4f9cf'); }

  // ---- near legs round it; the hind one clotted with pollen
  LN.forEach((J, i) => { f.bone('leg_n' + (i + 1)); H.leg(K, J, 20, { t, hair: 9, joints: 5, tw: i === 2 ? 1.25 : 1 }); });
  f.bone('leg_n3'); { const a = LN[2][2], b = LN[2][3], q = H.F3 && [lerp(a, b, 0.24), lerp(a, b, 0.92)], c = lerp(...q, 0.5), o = [[-13, -20], [-2, -26], [9, -20], [13, -4], [12, 12], [5, 22], [-6, 23], [-14, 12], [-16, -4]].map(v => add(c, [v[0] + rnd(f, -2, 2), v[1] + rnd(f, -2, 2)])); K.solid(o, [{ c, rx: 15, ry: 24, h: 12 }, ...[[-6, -12], [5, -8], [-7, 4], [5, 8], [-1, 16]].map(v => ({ c: add(c, v), rx: 7, ry: 6, h: 3, add: true }))], ['#fbf3b8', '#d9c56a', '#a88f44', '#6c5a2c', '#332a18'], { iw: 1.4, ih: 2.8, o: { hatch: 0 }, after: () => { for (let i = 0; i < 40; i++) { const p = add(c, [rnd(f, -14, 14), rnd(f, -24, 24)]); f.flat(ell(p, 1.7, 1.5, 0, 6), i % 3 ? '#6c5a2c' : '#fff8cc', { op: 0.75 }); } } }); K.fringe([add(c, [-15, -18]), add(c, [-17, 0]), add(c, [-13, 18])], { len: 11, gap: 6, side: 1 }); for (let i = 0; i < 9; i++) { const p = lerp(a, LN[2][1], f.r()); f.flat(ell(add(p, [rnd(f, -6, 6), rnd(f, -4, 5)]), 1.9, 1.6, 0, 6), '#cdb968', { stroke: '#4a3c1e', sw: 0.5 }); } }

  // ---- the head: mostly eye. A tuft of face under it, short elbowed feelers, the tongue let down with a drop on it
  f.bone('head');
  { const F = fr([430, 442], 0.22, 1), P = (q, m, tt, x) => K.shell(F(q), m, tt, x), an = d => F([[24, -14], [38 + d, -34], [54 + d, -36], [68 + d, -28], [78 + d, -12]]);
    H.furMass(f, [[380, 404], [404, 400], [414, 430], [408, 458], [386, 458], [374, 432]], { pal: GRN, flow: () => norm([-0.6, 0.6]), lie: [1, -0.4], edge: 9, edgeGap: 8, len: 14, w: 5, gap: 6.4, look: { inkW: 1.3, inkHeavy: 2.6 } });
    H.feeler(K, an(-7).map(p => add(p, [0, -4])), 11, { t: T.chitF, n: 9 });
    // tongue and its two sheaths
    f.stroke(F([[10, 40], [18, 60], [34, 76], [46, 92]]), 12, INK); f.stroke(F([[10, 40], [18, 60], [34, 76], [46, 92]]), 7.6, '#a5653f'); f.stroke(F([[13, 46], [20, 60], [34, 73]]), 2.6, '#e9b98a'); for (let i = 0; i < 9; i++) { const p = F3.rib(F([[10, 40], [18, 60], [34, 76], [46, 92]]), [3, 3, 3, 2], 6).at(0.15 + i * 0.09); f.line([add(p.p, mul(p.n, 3)), add(p.p, mul(p.n, -3))], 0.9, '#4a2a1c'); } H.venom(K, F.one([46, 91]), 5.4, 5);
    P([[-8, 30], [4, 26], [14, 34], [12, 54], [2, 58], [-6, 46]], [F.m([[2, 28], [6, 54]], [10, 6])], T.horn, { ih: 2.4 });
    P([[-30, -26], [-10, -42], [14, -40], [32, -24], [37, 0], [32, 26], [18, 42], [0, 44], [-18, 34], [-32, 10]], [F.e(2, 0, 38, 45, 0, 34)], t, { ih: 3.4 });
    H.eye(K, F([[-22, -26], [-6, -41], [13, -41], [28, -26], [32, -8], [26, 6], [14, 16], [2, 28], [-12, 24], [-22, 6], [-26, -12]]), [F.e(3, -9, 31, 36, 0.1, 27)], F, { gap: 4.4, ha: 0.4, t: ['#efe2ea', '#7d5c68', '#533e4a', '#32262f', '#171117'] });
    for (let k = 0; k < 60; k++) { const u = f.r(), v = f.r(), p = F.one([lerp([-10, 0], [26, 0], u)[0] + 6 * v, 14 + 26 * v - 8 * u]); H.lock(f, p, norm([0.35 + rnd(f, -0.3, 0.3), 1]), rnd(f, 9, 16), 3.6, rnd(f, -2, 2), GRN[u > 0.6 ? (f.r() < 0.5 ? 0 : 1) : f.r() < 0.5 ? 2 : 3], f.r() < 0.6 ? 1.1 : 0); }
    for (let k = 0; k < 16; k++) { const p = F.one([rnd(f, -22, 0), -36 + rnd(f, -3, 10)]); H.lock(f, p, norm([-0.7, -0.5 + rnd(f, -0.3, 0.3)]), 11, 3.4, 1, FUR[k % 3], 1); }
    P([[14, 22], [20, 24], [24, 34], [20, 46, 1], [15, 40], [11, 30]], [F.m([[16, 22], [20, 42]], [6, 3])], T.horn, { iw: 1.3, ih: 2.4 });
    K.shell(F(ell([25, -13], 6, 5, 0, 9)), [F.e(25, -13, 6.4, 5.4)], t, { iw: 1.2, ih: 2 }); H.feeler(K, an(0), 12.6, { t, n: 9 }); }

  f.bone('wing_n'); H.wing(K, add(WR, [-10, 2]), -2.98, 112, -1, { hind: true, k: 1, tears: [[0.6, 0.1]] }); H.wing(K, WR, -2.66, 178, -1, { k: 2, singe: true, tears: [[0.48, 0.08], [0.72, 0.12]] });
  f.bone('body'); for (let k = 0; k < 14; k++) H.lock(f, [314 + rnd(f, -9, 14), 350 + rnd(f, -5, 9)], norm([-0.8, -0.3 + rnd(f, -0.4, 0.4)]), 15, 5, 1, FUR[k % 3], 1.2);   // fur closing over the wing's root
  return f;
}
module.exports = { hiveDrone, heroes: [{ key: 'hive_drone', name: 'Hive Drone', tier: 'small', w: 600, h: 820, flip: true, build: hiveDrone }] };
