'use strict';
// Weaver's Knot (or_knot; OR, 2026-12-23). A hand and thread picture. By candlelight, close over a loom of many pale threads, her two hands, their fingertips ink-red, draw one small hard knot shut in a single red thread -> the thread runs on past her fingers and away over all the pale ones.
// Nothing hangs, no loop to put anything through. Anchor: the knot. Layers: loom -> red thread away -> sleeves, hands -> thread -> thumbs over it -> knot.
const { K, PV, W, Y, X, Q, hy, f, INK, NIP, NIPAT, SOFT, clip } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_knot', { land: [560, 330] }); Y.loomField(C); W.taper(C, [900, 160], 84, 17, {}); PV.halo(C, [560, 340], 330, 0.45, '#ffc880');
  const sk = '#c0a184', PL = [446, 356], PR = [674, 346], fg = NIP, grip = NIPAT;
  const R = Q.seer(C, { at: [560, 1100], scale: 2.7, lit: { dx: 0, dy: 7, rim: '#ffd8a0' } }, { n: { to: PL, hand: 'pinch', fg, grip, k: 0.45, sk, side: 1, abs: -22, shAt: [-170, 960], e: [-20, 640] }, f: { to: PR, hand: 'pinch', fg, grip, k: 0.45, sk, side: -1, abs: 202, shAt: [1290, 960], e: [1140, 636] } });
  const thr = (q, w = 8) => { X.line(C, q, w + 5, '#1c0404'); X.line(C, q, w, '#c0241c'); X.line(C, q.map(e => [e[0], e[1] - w * 0.22]), w * 0.28, '#ff8a70', 0.8); };
  thr([[700, 344], [806, 306], [896, 252], [958, 176]]);
  R.n.lap = R.f.lap = true; R.wrap(() => { R.arm('n'); R.arm('f'); });
  Y.overKnot(C, [PL[0] - 14, PL[1] + 1], [PR[0] + 14, PR[1] + 1], [560, 356], 21, 9.5);
  for (const [s, d] of [['n', 'M356,290H520V420H356Z'], ['f', 'M600,290H764V420H600Z']]) K.lit(C, () => clip(C, d, () => R.over(s, ['thumb'])), { dx: 0, dy: 5, rim: '#ffd8a0', solid: 1 });
  for (const s of ['n', 'f']) for (const i of [1, 2]) { const H = R[s].H, d = H.paths[i], t = H.tips[i - 1], id = 'ik' + C.id_(); C.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); C.raw(`<g clip-path="url(#${id})"><ellipse cx="${f(t[0])}" cy="${f(t[1])}" rx="34" ry="28" fill="#a01c14" opacity="0.72" ${SOFT}/></g>`); }
  return C.svg();
};
