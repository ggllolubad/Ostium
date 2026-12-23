'use strict';
// Severance (OC, 2026-12-23). A deep river gorge. A plank bridge runs across it from the far cliff to hers. Three of its four ropes already hang cut from her posts -> her quill knife has just gone through the last one -> the whole near end drops away, boards slip off, and the foe who was half way over goes down with it.
// Anchor: the cut rope at the blade. Layers: sky, gorge walls into mist, river -> far cliff, posts -> bridge, foe, falling boards -> her cliff, posts, stubs -> her, knife.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), B = require('../parts_bm'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), OF = require('../parts_orf'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, sub, frame, len: len2 } = G.T6;
module.exports = () => {
  const C = hy.card('or_severance', { land: [780, 380] }), r = rng(5), lit = '#ffe8b8';
  A2.sky(C, 330, '#4c88b0', '#f4e8cc'); PV.halo(C, [560, 130], 420, 0.5, '#fff4d0');
  // the gorge going away: walls behind walls, paler each time, the river between them
  G.farWall(C, [[330, 236], [400, 214], [470, 228], [540, 262], [600, 330]], 640, { col: '#a8bcc0', seed: 3, w: 2 }); G.farWall(C, [[596, 254], [680, 206], [760, 216], [850, 196]], 640, { col: '#a0b4b8', seed: 4, w: 2 });
  G.farWall(C, [[150, 196], [250, 182], [360, 204], [420, 250], [452, 330]], 640, { col: '#7c9ca8', seed: 5 }); G.farWall(C, [[660, 300], [690, 238], [760, 186], [900, 166], [1140, 130]], 640, { col: '#7494a0', seed: 7 });
  // the river, winding away between shingle banks into the mist
  { const L1 = PV.curve([[556, 424], [572, 446], [548, 468], [560, 494], [500, 524], [520, 560], [452, 630]], 30), R1 = PV.curve([[562, 424], [584, 446], [566, 470], [600, 496], [586, 528], [660, 562], [676, 630]], 30), bk = k => S([...L1.map(([x, y]) => [x - k * (y - 410) / 60, y]), ...R1.map(([x, y]) => [x + k * (y - 410) / 60, y]).reverse()], 0.5); C.raw(`<path d="${bk(9)}" fill="#98a494" opacity="0.8" ${SOFT}/><path d="${bk(3)}" fill="#c8ccb8" opacity="0.8" ${SOFT}/>`); path(C, bk(0), lg(C, [[0, '#e8f0e4', 0.4], [0.35, '#a4c4c4'], [1, '#5c8c94']], 0, 424, 0, 612), SOFT); const r2 = rng(8); for (let i = 0; i < 60; i++) { const j = 3 + Math.floor(r2() * 26), t = j / 30, a = L1[j], b2 = R1[j], x = a[0] + (b2[0] - a[0]) * (0.12 + r2() * 0.76), w = (b2[0] - a[0]) * (0.06 + r2() * 0.1), y = a[1] + r2() * 5; line(C, [[x - w, y + 1], [x, y - 1.6], [x + w, y + 1]], 1 + t * 1.6, i % 3 ? '#ffffff' : '#3c6c78', 0.6); } }
  for (const [x, y, rx, ry, o] of [[560, 420, 200, 60, 0.6], [470, 520, 220, 50, 0.4], [700, 500, 240, 60, 0.4], [720, 590, 60, 70, 0.7], [440, 600, 60, 50, 0.6]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#f0f0e4" opacity="${o}" ${SOFT}/>`);
  // the far cliff, its turf, pines, and the bridge's two posts there
  const P5 = require('../parts_bm5'), fc = PL([[-30, 262], [120, 258], [214, 268], [262, 282], [270, 330], [250, 372], [262, 430], [236, 500], [244, 640], [-30, 640]]);
  for (const [x, y, h] of [[20, 268, 190], [74, 266, 236], [132, 266, 170], [180, 270, 128]]) pine(C, x, y, h, x);
  G.cliff(C, fc, [-30, 256, 290, 640], { seed: 6 }); V.tufts(C, [[-20, 264], [120, 260], [214, 270], [262, 284]], 70, 16, { seed: 4, w: 2.2, col: ['#5c7038', '#7c8c48', '#a4a858', '#445830'] });
  const post = (x, y, h, w, s) => { PV.fbar(C, [[x, y], [x + 1, y - h * 0.5], [x + 2, y - h]], [w, w * 0.96, w * 0.9], { pal: { base: '#80603e', dark: '#241408', lite: '#d8ac70', edge: '#fff0c8' }, t: w * 0.4, grain: 6, seed: s }); C.raw(`<ellipse cx="${f(x + 2)}" cy="${f(y - h)}" rx="${f(w * 0.94)}" ry="${f(w * 0.34)}" fill="#d8b480" stroke="${INK}" stroke-width="3"/>`); };
  // the bridge, let go at this end: c(t) its middle, W(t) half its width across (to the far side)
  const cv = PV.curve([[258, 300], [306, 384], [380, 474], [480, 528], [570, 546], [640, 522]], 60), c = t => { const x = t * 60, i = Math.min(59, Math.floor(x)); return L2(cv[i], cv[i + 1], x - i); }, W = t => [15 + 22 * t, -7 - 9 * t], rl = (t, s) => add(c(t), mul(W(t), s)), ts = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  post(272, 290, 62, 8, 3);
  // the hand ropes, cut before: they hang down the rock
  const hung = (q, w, s) => { G.rope(C, q, w); OF.frayed(C, q[q.length - 1], 80, w, { seed: s, l: 20 }); }; hung([[275, 236], [300, 280], [312, 350], [306, 430], [312, 486]], 5.5, 3);
  G.rope(C, ts(0, 1).map(t => rl(t, 1)), 7); OF.frayed(C, rl(1, 1), -46, 8, { seed: 5, l: 27 });
  const gone = new Set([9, 11, 12, 15, 16, 18, 19]); for (let i = 0; i < 20; i++) { if (gone.has(i)) continue; const t = 0.03 + i * 0.0475, p = c(t), q = c(t + 0.02), l = len2(p, q), al = mul(sub(q, p), (8 + 7 * t) / l); G.slat(C, p, mul(W(t), 1.1), al, 4 + 4 * t, { seed: i + 2, ink: 2 + t * 1.4 }); }
  G.rope(C, ts(0, 1).map(t => rl(t, -1)), 8); OF.frayed(C, rl(1, -1), -50, 9, { seed: 9, l: 32 });
  // the foe in the air over the gap, boards going down round it
  const Lm = { rim: '#f0d8a0' }; B.foeLeg(C, Lm, [594, 340], [652, 360], [658, 414], 30, 0.6); B.foeLeg(C, Lm, [574, 356], [608, 406], [592, 460], 58, 0.62);
  Q.T.backArm(C, { col: '#0c0908' }, [524, 200], [594, 156], [638, 104], 0.62, 'open', '#e8d0a0');
  const M = G.foe(C, [606, 392], 330, 1, { k: 0.6, lean: [6, -20, -50, -84, -112], dy: [0, 14, 24, 28, 24], L: [700, 60], lit, eyes: 'wide', head: 2, seed: 5, glow: 0.2, shadow: false, w: [118, 98, 86, 80, 42] });
  M.arm(M.at(24.4, 0), [430, 286], [368, 246], 'open');
  post(238, 300, 74, 9, 5); hung([[241, 236], [262, 300], [270, 400], [262, 500]], 6.5, 6);
  require('../parts_bw').sword(C, [470, 470], [392, 398], { w: 7 });
  for (const [x, y, a, l, w, s] of [[664, 570, 24, 36, 9, 3], [586, 590, -38, 34, 9, 4], [730, 528, 64, 34, 8, 5], [372, 566, 12, 32, 8, 6]]) { const u = dir(a), n = dir(a + 74); G.slat(C, [x, y], mul(u, l), mul(n, w), 8, { seed: s }); }
  V.chips(C, V.scat(24, 480, 520, 260, 80, 1.6, 5, 5), { col: ['#c8a470', '#8c6c44', '#f0d8a8'] });
  // her own cliff
  const near = PL([[782, 500], [900, 486], [1140, 480], [1140, 650], [792, 650], [806, 604], [784, 560], [796, 528]]);
  G.cliff(C, near, [770, 478, 1140, 650], { seed: 9, bw: 96, dip: -0.03 });
  body(C, S([[776, 502], [880, 482], [1000, 478], [1150, 470], [1150, 520], [1040, 512], [960, 524], [880, 512], [820, 520]], 0.6), { col: '#7c8c48', dark: '#28341a', lite: '#f0ecac', w: 5, r: 9, sh: [0, -6] }); V.tufts(C, [[780, 500], [880, 484], [1000, 480], [1140, 472]], 70, 24, { seed: 7, w: 2.8, col: ['#5c7038', '#7c8c48', '#a4a858', '#445830'] });
  const st = (p, a, l, w, s) => { const e = add(p, [Math.cos(a * V.D2) * l, Math.sin(a * V.D2) * l]); G.rope(C, [p, L2(p, e, 0.5), e], w); OF.frayed(C, e, a, w, { seed: s, l: w * 2.8 }); };
  const wrap = (x, y, w, n) => { for (let i = 0; i < n; i++) G.rope(C, [[x - w, y + i * 8 - 2], [x, y + i * 8 + 3], [x + w, y + i * 8 - 1]], 7); };
  post(884, 500, 118, 15, 8); wrap(885, 398, 16, 2); st([871, 404], 112, 30, 8, 3); wrap(884, 470, 16, 2); st([870, 476], 140, 26, 8, 6);
  // her: the cut
  V.under(C, 968, 516, 96, 9, 0.5); const kn = [782, 344], ka = 126;
  post(820, 512, 128, 17, 9); wrap(821, 466, 18, 2); st([804, 472], 150, 24, 9, 8); wrap(821, 396, 18, 3);
  G.rope(C, [[803, 404], [780, 410], [758, 420]], 10); OF.frayed(C, [758, 420], 156, 10, { seed: 4, l: 27 });
  const R0 = Q.seer(C, { at: [936, 300], scale: 0.75, mirror: true, torso: 16, head: 6, lit: { dx: 5, dy: 3, rim: lit } }, { n: { to: kn, hand: 'fist', a: 0 }, f: { to: [818, 387], hand: 'flat', abs: 172, dir: [1, 0.6] } });
  R0.draw({ mid: () => G.penKnife(C, kn, ka, 0.86, -1) });
  return C.svg();
  function pine(C2, x, y, h, s) { const r2 = rng(s + 3); line(C2, [[x, y + 6], [x + 1, y - h * 0.9]], h * 0.04, '#2c2418'); for (let i = 0; i < 7; i++) { const t = i / 7, yy = y - h * (0.12 + 0.84 * t), w = h * 0.24 * (1 - t) + 7, q = [[x - w, yy + h * 0.07], [x - w * 0.62, yy + h * 0.045], [x - w * 0.5, yy + h * 0.08], [x - w * 0.12, yy + h * 0.05], [x + w * 0.2, yy + h * 0.085], [x + w * 0.5, yy + h * 0.05], [x + w * 0.96, yy + h * 0.075], [x + w * 0.3, yy - h * 0.06], [x, yy - h * 0.13], [x - w * 0.3, yy - h * 0.05]].map(p => [p[0] + (r2() - 0.5) * 5, p[1]]); path(C2, PL(q), ['#3c5444', '#48604a', '#34483c'][i % 3], 'stroke="#18241c" stroke-width="2.6" stroke-linejoin="round"'); line(C2, [[x - w * 0.5, yy + h * 0.03], [x, yy - h * 0.1]], 2, '#a8b890', 0.5); } }
};
