'use strict';
// Billhook (helper C, 2026-12-22). A field edge in frost, the hedge half laid. He took the hedger's billhook off its stump; one hand on his planted door -> the hook's beak is through a caster's wide sleeve -> the cloth is drawn out to a peak and the caster comes with it, off its balance, its staff swinging wide.
// Anchor: the cloth in the crook. Layers: field, hedge -> stump -> caster -> hook -> cloth -> beak -> him.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), { overEdge, strapGrip } = require('../parts_grip'), PV = require('../parts_pv'), Z = require('../parts_bw7'), F3 = require('../parts_fix3'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_hook_and_drag', { land: [436, 292] }), L = [470, 236], lit = '#fff0c8'; Z.laidHedge(C);
  C.raw(`<ellipse cx="480" cy="372" rx="250" ry="92" fill="#cdbd94" opacity="0.62" ${Z.SOFT}/><ellipse cx="500" cy="350" rx="190" ry="70" fill="#e4d4a8" opacity="0.5" ${Z.SOFT}/>`);
const g = [696, 272], ha = 167; let M; const R = W.him(C, { torso: -32, head: 22 }, { at: [850, 404], scale: 0.86, mirror: true, feet: { n: [728, 560], f: [634, 546] } }, { n: { to: g, len: 1.6, bend: 1, grip: ha, maxBend: 100 }, f: { to: [1034, 306], len: 1.5, bend: -1, grip: 86 } });
  { const k = 0.84;
    PV.flames(C, [[-10, -100, 62, 26, 6], [9, -76, 70, 26, -6], [0, -92, 92, 30, 8]].map(([x, a, l, w, q], n) => ({ b: [66 + x, 176], a, L: l, w, s: q, ph: n * 1.7 })), { cols: ['#2c6a72', '#5cb0a8', '#b8ecd8', '#f4fff4'] });
    M = Y.foe(C, [[150, 578], [164, 492], [192, 404], [234, 332], [256, 310]], k, 1, { L, lit, seed: 8, head: 10, eyes: 'wide' });
    PV.fbar(C, [[170, 596], [124, 400], [70, 182]], 15, { pal: { base: '#7a5636', dark: '#140c07', lite: '#b88c5c', edge: '#ffe0b0' }, t: 4, grain: 6 }); for (const [x, y, d] of [[54, 158, -8], [84, 152, 10]]) Z.line(C, [[70, 190], [x, 178], [x + d, y - 10]], 8, '#120b07'), Z.line(C, [[70, 190], [x, 178], [x + d, y - 10]], 4, '#a0a8ac');
    M.arm([194, 380], [112, 420], [112, 344], null); M.grip([110, 344], -104);
  }
  R.shadow(598); R.draw();
  // the hook goes round behind the foe's forearm, inside the wide sleeve: the arm is dragged out and up, its cloth bunched in the crook, the beak's point out through it in front
  { const Q = F3.hedgeHook(C, g, ha, -1, 1), w = Q(272, 6); F3.sleeveArm(C, M, [272, 380], [424, 462], [w[0], w[1] + 2], Q); F3.hedgeHook(C, g, ha, -1, 1, { part: 'tip' }); require('../parts_lvb').still(C, () => R.top('n', ['hand'], true)); }
  { const P = Z.door(C, [[1026, 126], [1108, 146], [1100, 580], [1016, 596]], [-22, 4], { L: [400, 200], seed: 5 }), p = P(0, 0.385); F3.overEdge(C, [p[0] - 21, p[1] + 3], 4, 1.05); }
  return C.svg();
};
