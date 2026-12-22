'use strict';
// Hangman's Knot (urgent2 2026-12-22). A hand and thread picture. By candlelight, close over a loom of many pale threads, her two hands, the fingertips ink-red, draw one small hard knot shut in a single red thread -> the thread runs on past her fingers and away over all the pale ones.
// Nothing hangs, no loop to put anything through. Anchor: the knot. Layers: loom -> red thread away -> sleeves -> hands -> knot -> fingers over the thread.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), A3 = require('../parts_al3'), E6 = require('../parts_el6'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_knot', { land: [560, 330] }); Y.loomField(C); W.taper(C, [900, 160], 84, 17, {}); PV.halo(C, [560, 340], 330, 0.45, '#ffc880');
  const sk = '#c0a184', k = 1.32, PL = [452, 372], PR = [668, 352], mk = (wr, a, side, p) => { let H = E6.hand6(C, wr, a, k, { sk, light: 0, side, fg: A3.PINCH, tips: [] .length ? 0 : undefined }); const t = H.P(170, -38), w2 = [wr[0] + p[0] - t[0], wr[1] + p[1] - t[1]]; const o = { sk, light: 0, side, fg: A3.PINCH }; return { H: A3.gloveHand(C, w2, a, k, o), w: w2, a }; };
  const hl = mk([200, 480], -26, 1, PL), hr = mk([930, 470], 206, -1, PR);
  // the thread beyond her hands, over the loom
  Y.overKnot(C, [-20, 604], [hl.w[0] - 60, hl.w[1] + 100], [-200, 700], 1, 8); X.line(C, [[700, 346], [820, 300], [920, 262], [1010, 210]], 12, '#1c0404'); X.line(C, [[700, 346], [820, 300], [920, 262], [1010, 210]], 7, '#c0241c');
  hl.H.draw(); hr.H.draw();
  // sleeves in from the corners, over the wrists
  for (const [h, sd] of [[hl, -1], [hr, 1]]) { const a = h.a / 57.2958, u = [Math.cos(a), Math.sin(a)], at = d => [h.w[0] - u[0] * d, h.w[1] - u[1] * d]; A.tube(C, [at(320), at(160), at(-34)], 186, 118, { col: '#3a3444', dark: '#0c0a10', lite: '#d8b890', w: 7, cap: 'flat', lx: 1 }); const m = at(-34), n = [-u[1], u[0]]; X.line(C, [[m[0] + n[0] * 62, m[1] + n[1] * 62], [m[0] + u[0] * 14, m[1] + u[1] * 14], [m[0] - n[0] * 62, m[1] - n[1] * 62]], 22, INK); X.line(C, [[m[0] + n[0] * 61, m[1] + n[1] * 61], [m[0] + u[0] * 14, m[1] + u[1] * 14], [m[0] - n[0] * 61, m[1] - n[1] * 61]], 13, '#6a4a5a'); for (const o of [-0.5, 0.1, 0.55]) X.line(C, [[at(300)[0] + n[0] * 80 * o, at(300)[1] + n[1] * 80 * o], [at(150)[0] + n[0] * 66 * o, at(150)[1] + n[1] * 66 * o], [at(40)[0] + n[0] * 50 * o, at(40)[1] + n[1] * 50 * o]], 5, '#0c0a10', 0.6); }
  const kn = [560, 362]; Y.overKnot(C, PL, PR, kn, 21, 9.5); hl.H.front(['thumb']); hr.H.front(['thumb']);
  // ink-red fingertips
  for (const h of [hl, hr]) for (const i of [1, 2]) { const d = h.H.paths[i], t = h.H.tips[i - 1], id = 'ik' + C.id_(); C.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); C.raw(`<g clip-path="url(#${id})"><ellipse cx="${f(t[0])}" cy="${f(t[1])}" rx="36" ry="30" fill="#a01c14" opacity="0.72" filter="url(#soft)"/></g>`); }
  return C.svg();
};
