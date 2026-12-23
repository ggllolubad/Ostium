'use strict';
// Billhook (helper C, 2026-12-22). A field edge in frost, the hedge half laid. He took the hedger's billhook off its stump; one hand on his planted door -> the hook's beak is through a caster's wide sleeve -> the cloth is drawn out to a peak and the caster comes with it, off its balance, its staff swinging wide.
// Anchor: the cloth in the crook. Layers: field, hedge -> stump -> caster -> hook -> cloth -> beak -> him.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), { overEdge, strapGrip } = require('../parts_grip'), PV = require('../parts_pv'), Z = require('../parts_bw7'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_hook_and_drag', { land: [436, 292] }), L = [470, 236], lit = '#fff0c8'; Z.laidHedge(C);
  C.raw(`<ellipse cx="480" cy="372" rx="250" ry="92" fill="#cdbd94" opacity="0.62" ${Z.SOFT}/><ellipse cx="500" cy="350" rx="190" ry="70" fill="#e4d4a8" opacity="0.5" ${Z.SOFT}/>`);
  const g = [712, 268], ha = 172, R = W.him(C, { torso: -32, head: 22 }, { at: [866, 404], scale: 0.86, mirror: true, feet: { n: [744, 560], f: [650, 546] } }, { n: { to: g, len: 1.4, bend: 1, grip: ha, maxBend: 100 }, f: { to: [1000, 300], len: 1.45, bend: -1, grip: 86 } });
  { const k = 0.84;
    PV.flames(C, [[-10, -100, 62, 26, 6], [9, -76, 70, 26, -6], [0, -92, 92, 30, 8]].map(([x, a, l, w, q], n) => ({ b: [66 + x, 176], a, L: l, w, s: q, ph: n * 1.7 })), { cols: ['#2c6a72', '#5cb0a8', '#b8ecd8', '#f4fff4'] });
    const M = Y.foe(C, [[150, 578], [164, 492], [192, 404], [234, 332], [256, 310]], k, 1, { L, lit, seed: 8, head: 10, eyes: 'wide' });
    PV.fbar(C, [[170, 596], [124, 400], [70, 182]], 15, { pal: { base: '#7a5636', dark: '#140c07', lite: '#b88c5c', edge: '#ffe0b0' }, t: 4, grain: 6 }); for (const [x, y, d] of [[54, 158, -8], [84, 152, 10]]) Z.line(C, [[70, 190], [x, 178], [x + d, y - 10]], 8, '#120b07'), Z.line(C, [[70, 190], [x, 178], [x + d, y - 10]], 4, '#a0a8ac');
    M.arm([194, 380], [112, 420], [112, 344], null); M.grip([110, 344], -104);
    // his pulled arm, straight out; the wide sleeve round it goes up to a point on the beak and hangs from there
    M.arm([282, 372], [364, 408], [450, 414], 'open');
    const X0 = [476, 330], pk = `M268,336C340,356 420,356 ${X0[0]},${X0[1]}C462,356 452,384 442,398C436,420 430,446 420,470C382,464 330,452 284,424Z`; C.raw(`<path d="${pk}" fill="#0f0a08"/><path d="M286,342C346,358 420,356 ${X0[0]},${X0[1]}C462,356 452,384 442,398C436,420 430,446 420,470C382,464 330,452 290,428" fill="none" stroke="${M.rim}" stroke-width="3.6" stroke-linejoin="round"/>`);
    for (const [q, w, o] of [[[[460, 334], [420, 372], [372, 384]], 3, 0.8], [[[462, 340], [440, 382], [424, 396]], 2.6, 0.7], [[[452, 334], [380, 362], [318, 362]], 2.4, 0.55]]) { Z.line(C, q.map(p => [p[0] + 2, p[1] + 5]), 6, '#000', 0.8); Z.line(C, q, w, lit, o * 0.7); }
    Z.line(C, [[300, 384], [366, 396], [438, 402]], 3, lit, 0.55); Z.line(C, [[322, 420], [370, 430], [430, 430]], 3, lit, 0.5); Z.line(C, [[426, 398], [432, 414], [426, 432]], 5, '#000', 0.9);
  }
  R.shadow(598); R.draw(); Z.billhook(C, g, ha - 5, -1, 1.04, { lit }); R.top('n', ['hand']);
  { const P = Z.door(C, [[1000, 126], [1096, 146], [1088, 580], [990, 596]], [-22, 4], { L: [400, 200], seed: 5 }), p = P(0, 0.37); overEdge(C, [p[0] - 21, p[1] + 3], 4, 1.05); }
  return C.svg();
};
