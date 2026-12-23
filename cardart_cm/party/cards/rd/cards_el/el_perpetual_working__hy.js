'use strict';
// Perpetual Working (el-p2, 2026-12-22). A glass house by its furnace. A glass engine as tall as he is: a great bulb, a coil of thick pipe climbing off it, a return pipe coming down the other side, so the
// course in it runs for ever round -> he opens the last tap, the brass one on the return.
// Anchor: the tap T. Layers: workshop -> post -> coil's far halves -> return pipe -> near halves -> bulb, cradle -> tap -> him, his fist on the key.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), E6 = require('../parts_el6'), X4 = require('../parts_el14'), { hy, f, smooth } = K;
const V = require('../parts_el26'), E5 = require('../parts_el5'); // VA, 23 Dec: in the bulb the void is a slow whirl with stars, the frost hoar on the glass and one cluster of crystals up from the floor (WA: crystals from above and below were a mouth with teeth)
const bulb = (C, c, rx, ry, course) => { const m0 = E5.matter; if (course === 'void') E5.matter = (K1, co, d) => V.whirl26(K1, d, c, rx * 0.93, ry * 0.9, { seed: 6, stars: 40 }); if (course === 'frost') E5.matter = (K1, co, d) => require('../parts_el31').iceBulb31(K1, d, c, rx * 0.93, ry * 0.9, { seed: 6 }); if (course === 'fire') E5.matter = (K1, co, d) => require('../parts_el31').fireBulb31(K1, d, c, rx * 0.93, ry * 0.9, { seed: 6 }); try { E6.glassBulb(C, c, rx, ry, course, { seed: 5 }); } finally { E5.matter = m0; } };
module.exports = (course = 'fire') => {
  const C = hy.card('el_perpetual_working', { land: [560, 300], course }), cl = M.CC[course][3]; E6.glassWorks(C);
  const X = 340, RX = 158, ry = 34, y0 = 350, dy = 82, N = 3, w = 25, T = [640, 262], IR = { col: '#4a4846', dark: '#0e0d0c', lite: '#c0b4a8', w: 4, lx: 1 };
  C.raw(`<ellipse cx="${X + 60}" cy="584" rx="330" ry="18" fill="#000" opacity="0.6" filter="url(#soft)"/>`); M.light(C, course, [X, 300], 420, 0.5);
  // the engine is ONE glass tube: out of the bulb, up through three turns of a true coil (its centre line a helix, drawn as a stroke, so every turn passes behind and comes round to the next), over the top and down the return pipe
  const TURN = Math.PI * 2, H = (a, b, n = 120) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [X - RX * Math.cos(t), y0 - dy * t / TURN + ry * Math.sin(t)]; }), XR = X + RX, yt = y0 - (N - 0.5) * dy, yb = y0 + dy / 2;
  for (let i = 0; i < N; i++) X4.pipe14(C, H(-Math.PI + i * TURN, i * TURN), w, course, { seed: 20 + i * 3, dim: [X - RX - w, XR + w, 0.55], hi: i, raw: true });
  A.tube(C, [[X, -10], [X, 260], [X, 460]], 17, 17, IR);
  X4.pipe14(C, [T, [T[0], T[1] + 90], [T[0] - 6, 410], [T[0] - 50, 474], [X + 150, 500]], w, course, { seed: 47 }); X4.pipe14(C, [[X + 70, 470], [X + 106, 464], [XR - 12, 440], [XR, yb + 12], [XR, yb]], w, course, { seed: 61 });
  for (let i = 0; i < N; i++) X4.pipe14(C, H(i * TURN, Math.PI + i * TURN), w, course, { seed: 4 + i * 5, raw: true });
  X4.pipe14(C, [[XR, yt], [XR, yt - 24], [XR + 4, 92], [XR + 34, 58], [XR + 78, 48], [T[0] - 34, 62], [T[0] - 2, 112], [T[0], 170], [T[0], T[1]]], w, course, { seed: 41 });
  bulb(C, [X + 10, 508], 156, 66, course); E6.brassCollar(C, [X + 92, 463], -14, w + 7, 11); E6.brassCollar(C, [X + 160, 500], -8, w + 7, 12);
  A.tube(C, [[X - 116, 546], [X - 50, 570], [X + 10, 577], [X + 80, 570], [X + 146, 546]], 15, 15, IR); for (const [a, b] of [[-112, -168], [142, 190]]) A.tube(C, [[X + a, 546], [X + (a + b) / 2, 570], [X + b, 594]], 15, 13, IR);
  // the tap: two collars, a fat body, a stem toward him, its key
  E6.brassCollar(C, [T[0], T[1] - 36], 90, w + 9, 10); E6.brassCollar(C, [T[0], T[1] + 36], 90, w + 9, 10); A.tube(C, [[T[0], T[1] - 28], T, [T[0], T[1] + 28]], 64, 64, { col: '#a87c30', dark: '#2a1a06', lite: '#ffe9a8', w: 4, cap: 'butt' }); A.tube(C, [[T[0] + 26, T[1]], [T[0] + 46, T[1]], [T[0] + 72, T[1]]], 24, 20, { col: '#b88a3a', dark: '#2a1a06', lite: '#ffe9a8', w: 3.4 });
  const g = [T[0] + 78, T[1]], key = () => A.tube(C, [[g[0] + 14, g[1] - 54], g, [g[0] - 14, g[1] + 54]], 17, 17, { col: '#c8983e', dark: '#2a1a06', lite: '#fff0b8', w: 3.4 });
  const m = M.mage(C, { torso: 22, head: -8 }, { at: [900, 318], scale: 0.94, mirror: true, course, legs: { n: { a: [972, 562] }, f: { a: [822, 556] } } }, { n: { to: g, grip: -105, bend: 1, len: 1.12 }, f: { to: [772, 396], open: true, spread: 0.5, curl: 0.3, wrist: -10, bend: 1, len: 1 } });
  m.shadow(885, 588, 160); const dr = () => m.draw(); dr(); E4.onFig(C, dr, () => PV.halo(C, [T[0] - 60, 320], 420, 1, cl), { op: 0.8, edge: [16, -4] }); m.eye(); key(); m.top('n', ['hand']); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
