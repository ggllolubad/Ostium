'use strict';
// Unravel (OA, 2026-12-22). A palace gallery by day. She has got hold of the loose end of the long red carpet and hauls hand over hand -> it ravels out row by row into a heap of wool at her feet -> what is left of it comes sliding to her with the foe on it, its feet going from under it.
// Anchor: the carpet's ravelling end. The thread runs from the carpet to her hands only, never near the foe's body. Layers: wall, windows, floor -> carpet -> foe -> thread -> heap (back) -> her -> thread through her fists -> heap (front).
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), Y = require('../parts_x2'), B = require('../parts_bm'), U = require('../parts_du2'), Q = require('../parts_or4'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T;
module.exports = () => {
  const C = hy.card('or_pull_the_thread', { land: [560, 480] }), r = rng(4), lit = '#f4ecd4', fy = 446;
  // the wall: panelled, pale green and gold
  path(C, `M-10,-10H1130V${fy}H-10Z`, lg(C, [[0, '#4c5c58'], [0.5, '#7c8c80'], [1, '#6c7468']], 0, 0, 0, fy));
  const wins = [[150, 118], [430, 118], [710, 118], [990, 118]], wt = 40, wb = 366;
  for (const [x, w] of wins) { const h = w / 2, d = k => `M${x - h - k},${wb + k}V${wt + h}A${h + k},${h + k} 0 0 1 ${x + h + k},${wt + h}V${wb + k}Z`; path(C, d(18), '#b89c5c', `stroke="${INK}" stroke-width="4"`); path(C, d(8), '#6c5830', 'stroke="#2c2010" stroke-width="2.4"'); path(C, d(0), lg(C, [[0, '#a8c4dc'], [0.55, '#e4ecec'], [0.62, '#b8c8a8'], [1, '#7c9470']], 0, wt, 0, wb), `stroke="${INK}" stroke-width="4"`);
    clip(C, d(0), () => { for (let i = 0; i < 5; i++) { const tx = x - h + 10 + i * 26 + r() * 10; body(C, S([[tx - 9, 268], [tx - 12, 240], [tx - 4, 214 - r() * 16], [tx + 6, 216], [tx + 12, 242], [tx + 8, 268]]), { col: '#6c8c68', dark: '#34503c', lite: '#dce8b8', w: 2, r: 5 }); } for (const q of [[[x - 10, 366], [x - 4, 300], [x + 2, 268], [x + 8, 268], [x + 14, 300], [x + 30, 366]]]) path(C, PL(q), '#d8d0a8', 'opacity="0.8"'); for (const o of [-20, 20]) line(C, [[x + o, -10], [x + o, wb]], 4.4, '#5c4c34'); for (let y = 92; y < wb; y += 46) line(C, [[x - h, y], [x + h, y]], 3.6, '#5c4c34'); line(C, [[x - h + 6, wb], [x - h + 6, wt + h]], 4, '#ffffff', 0.7); });
    body(C, PL([[x - h - 24, wb + 14], [x + h + 24, wb + 14], [x + h + 20, wb + 26], [x - h - 20, wb + 26]]), { col: '#c8ac6c', dark: '#4c3a18', lite: '#fff4cc', w: 3.4, r: 3 }); }
  // between them: pilasters, a painted ancestor and a mirror
  for (const x of [10, 290, 570, 850, 1130]) { body(C, PL([[x - 26, 30], [x + 26, 30], [x + 26, fy], [x - 26, fy]]), { col: '#8c988c', dark: '#3c4844', lite: '#f4f4dc', w: 3.4, r: 7, inside: () => { for (const o of [-13, 0, 13]) { line(C, [[x + o, 56], [x + o, fy - 26]], 4, '#4c5850', 0.6); line(C, [[x + o + 3, 56], [x + o + 3, fy - 26]], 1.6, '#f4f4dc', 0.5); } } }); body(C, S([[x - 36, 26], [x + 36, 26], [x + 30, 50], [x - 30, 50]], 0.3), { col: '#c8ac6c', dark: '#4c3a18', lite: '#fff4cc', w: 3.4, r: 4 }); body(C, PL([[x - 32, fy - 24], [x + 32, fy - 24], [x + 34, fy], [x - 34, fy]]), { col: '#7c887c', dark: '#343c38', lite: '#f0f0d8', w: 3.4, r: 4 }); }
  body(C, PL([[-20, -10], [1140, -10], [1140, 20], [-20, 20]]), { col: '#c8ac6c', dark: '#4c3a18', lite: '#fff4cc', w: 4, r: 5 }); path(C, `M-10,${wb + 34}H1130V${fy}H-10Z`, '#4c5850', 'opacity="0.35"');
  // the floor: big polished squares of two marbles, running to a point behind the middle window
  const vp = [600, 190], F = (x, d) => [vp[0] + x * d, vp[1] + (fy - vp[1]) * d]; path(C, `M-10,${fy}H1130V640H-10Z`, '#b8ac94'); const ds = [1, 1.12, 1.27, 1.45, 1.68, 1.98]; for (let j = 0; j < 5; j++) for (let i = -9; i < 9; i++) { const q = PL([F(i * 84, ds[j]), F((i + 1) * 84, ds[j]), F((i + 1) * 84, ds[j + 1]), F(i * 84, ds[j + 1])]); path(C, q, (i + j) % 2 ? '#c4b89c' : '#6c6c68', 'stroke="#3c3830" stroke-width="1.8"'); for (let k = 0; k < 2; k++) { const a = F((i + r()) * 84, ds[j] + (ds[j + 1] - ds[j]) * r()); line(C, [a, [a[0] + 14, a[1] + 5], [a[0] + 24, a[1] + 3]], 1.4, '#e8e0c8', 0.35); } }
  // window light lying across it
  for (const [x, w] of wins) path(C, PL([[x - w / 2, fy], [x + w / 2, fy], [x + w / 2 - 110, 640], [x - w / 2 - 150, 640]]), '#fff8e0', `opacity="0.4" ${SOFT}`); path(C, `M-10,${fy - 8}H1130V${fy + 14}H-10Z`, '#14120c', `opacity="0.5" ${SOFT}`);
  // what is left of the carpet: a long strip, its near end coming apart; a ruck in it where it has caught
  const top = x => 498 - 14 * Math.exp(-Math.pow((x - 486) / 26, 2)), bot = x => 578 - 16 * Math.exp(-Math.pow((x - 500) / 30, 2)), E0 = 588, N = 60, a = [], b = []; for (let i = 0; i <= N; i++) { const x = -30 + (E0 + 30) * i / N; a.push([x, top(x)]); b.unshift([x + 14 * (i / N), bot(x)]); } const cp = PL([...a, ...b]);
  path(C, cp, '#0c0604', `opacity="0.6" transform="translate(4,9)" ${SOFT}`);
  // bare warp where the wool has gone
  for (let i = 0; i < 15; i++) { const t = i / 14, y = 500 + 76 * t, x0 = E0 - 6 + 14 * t, l = 44 + r() * 44, w = (r() - 0.5) * 22, q = S([[x0, y], [x0 + l * 0.35, y + 2 + w * 0.2], [x0 + l * 0.7, y + 3 + w], [x0 + l, y + 5 + w * 0.5]], 0.8, false); C.raw(`<path d="${q}" fill="none" stroke="#2c2010" stroke-width="5" stroke-linecap="round"/><path d="${q}" fill="none" stroke="#e4d4ac" stroke-width="2.6" stroke-linecap="round"/>`); }
  body(C, cp, { col: '#a82a20', dark: '#380a08', lite: '#ffb098', w: 5, r: 8, sh: [-2, 5], inside: () => { const P = (x, t) => [x + 14 * (x / E0) * t, top(x) + (bot(x) - top(x)) * t], strip = (t0, t1, c, o = 1) => { const q = [], z = []; for (let i = 0; i <= N; i++) { const x = -30 + (E0 + 40) * i / N; q.push(P(x, t0)); z.unshift(P(x, t1)); } path(C, PL([...q, ...z]), c, `opacity="${o}"`); };
    strip(0.09, 0.2, '#d8a848'); strip(0.8, 0.91, '#d8a848'); strip(0.12, 0.17, '#2c3c5c'); strip(0.83, 0.88, '#2c3c5c'); for (let i = 0; i < 24; i++) { const x = -20 + i * 27; for (const t of [0.145, 0.855]) { const z = P(x, t); C.raw(`<circle cx="${f(z[0])}" cy="${f(z[1])}" r="2.8" fill="#f4e0a0"/>`); } }
    for (let i = 0; i < 7; i++) { const x = 20 + i * 96, z = (u, t) => P(x + u, t); path(C, PL([z(-40, 0.5), z(0, 0.26), z(40, 0.5), z(0, 0.74)]), '#2c3c5c', 'stroke="#f0d890" stroke-width="2.6"'); path(C, PL([z(-20, 0.5), z(0, 0.38), z(20, 0.5), z(0, 0.62)]), '#d8a848', 'stroke="#4c1810" stroke-width="2"'); const v = z(48, 0.5); C.raw(`<circle cx="${f(v[0])}" cy="${f(v[1])}" r="4" fill="#f0d890"/>`); }
    for (let i = 0; i < 150; i++) { const x = r() * 600, t = r(), z = P(x, t); line(C, [z, [z[0] + 1.6, z[1] + 6]], 1.3, r() < 0.5 ? '#2c0806' : '#ffc0a0', 0.35); } for (const x of [462, 512]) line(C, [P(x, 0), P(x + 3, 0.5), P(x, 1)], 13, x < 480 ? '#ffd0b0' : '#1c0404', x < 480 ? 0.35 : 0.5, SOFT);
    path(C, PL([P(E0 - 40, 0), P(E0 + 6, 0), P(E0 + 6, 1), P(E0 - 40, 1)]), '#1c0404', `opacity="0.35" ${SOFT}`); } });
  // the last rows, loosened into loops
  for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8, x = E0 - 8 + 14 * t, y = 500 + 76 * t; Q.yarn(C, [[x - 10, y - 4], [x + 8, y - 6], [x + 15 + r() * 8, y], [x + 7, y + 5], [x - 10, y + 4]], 4.4, { seed: i + 2, hair: 0 }); }
  // dust jumping at the ruck and at the floor it slides over
  for (const [x, y, z] of [[60, 588, 24], [150, 592, 20], [250, 590, 26], [360, 592, 22], [470, 590, 20]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${z * 1.7}" ry="${z * 0.42}" fill="#f0e4c8" opacity="0.5" ${SOFT}/>`); for (const [x, y, l] of [[30, 604, 120], [200, 606, 150], [400, 603, 110]]) line(C, [[x, y], [x + l / 2, y - 1], [x + l, y]], 3, '#fff4d8', 0.5);
  // the foe: its feet carried off toward her, the rest of it left behind
  const Lm = { rim: '#e8dcb8' }; C.raw(`<ellipse cx="370" cy="552" rx="110" ry="10" fill="#0c0404" opacity="0.6" ${SOFT}/>`);
  B.foeLeg(C, Lm, [300, 440], [350, 482], [372, 524], -8, 0.72); B.foeLeg(C, Lm, [336, 440], [410, 470], [450, 520], -16, 0.76);
  const M = Y.foe(C, [[352, 500], [324, 420], [284, 334], [236, 250], [212, 212]], 0.86, 1, { L: [500, 120], lit, eyes: 'wide', seed: 5, head: 10, rimW: 4, glow: 0.3, shadow: false, near: { sh: [276, 274], el: [356, 266], wr: [412, 196], hand: 'open', drop: 0 } });
  M.sword([214, 282], [132, 320], [84, 254], -122, 150, 9);
  // the thread, from the carpet's end up to her far hand
  const g1 = [806, 316], g2 = [934, 396]; Q.woolHeap(C, [846, 588], 270, 82, { seed: 9, n: 50, w: 5.4 });
  Q.yarn(C, [[600, 506], [640, 494], [700, 440], [756, 372], g1], 7.5, { seed: 5 }); 
  // her, thrown back, hand over hand
  const o = { at: [946, 336], scale: 0.86, mirror: true, rot: 13, torso: -4, head: 4, lit: { dx: 5, dy: 4, rim: lit } }; C.raw(`<ellipse cx="930" cy="594" rx="130" ry="9" fill="#0c0604" opacity="0.6" ${SOFT}/>`);
  const R = Q.seer(C, o, { n: { to: g2, hand: 'fist', a: 40 }, f: { to: g1, hand: 'fist', a: 10 } });
  R.draw({ mid: () => { Q.yarn(C, [[g1[0] - 22, g1[1] + 26], g1, [850, 352], [896, 384], g2, [938, 424], [928, 470], [906, 510], [880, 550]], 7.5, { seed: 6 }); R.over('f', ['index', 'middle', 'ring', 'little']); } });
  Q.woolHeap(C, [866, 598], 230, 62, { seed: 12, n: 46, w: 5.4 });
  return C.svg();
};
