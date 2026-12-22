'use strict';
// Pyre of the Damned. WIDE-DISTANT (2/2). Chain: the Pursuivant, small at the left, his shot just gone -> the front foe of a
// file -> the file runs away from him into depth, every one of them alight -> their fires have joined into one roaring
// column, brightest low, torn at its crown.
// 3D: ground plane, horizon y ~ 452; the file lies on one line running away to the right: feet y 598, 572, 552, 537, 526
// and heights shrinking with it. He stands off to the side of its near end, so the fire is between us and the dark.
// Layers: floor -> glow -> dark smoke crown -> back tongues -> far foes to near, each with fire behind and before it ->
// front tongues low -> sparks -> him.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_pyre_of_the_damned', { land: [690, 420] }), r = A.rng11(17);
  S.floorFade(C, 446, { col: '#33241a', op: 0.95, band: 90 });
  const FT = [[474, 602, 292], [618, 574, 246], [742, 552, 212], [846, 534, 186], [930, 519, 166]], at = t => { const i = Math.min(3, Math.floor(t * 4)), q = t * 4 - i, a = FT[i], b = FT[i + 1]; return [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * q); };
  C.raw('<ellipse cx="680" cy="576" rx="400" ry="54" fill="#ff8a30" opacity="0.42" filter="url(#soft2)"/>'); A.halo(C, [690, 380], 520, 0.75);
  // smoke torn off the crown
  A.smokeMass(C, [[600, 60, 80, 0.4], [700, 20, 96, 0.3], [800, 40, 90, 0.5], [900, 0, 90, 0.3], [560, 0, 80, 0.2], [980, 40, 70, 0.2], [760, -20, 100, 0.4]], { fire: [690, 260], reach: 330, op: 0.75, cold: '#6a6460', mid: '#3c3532' });
  // everything burning stands on one ground line running away to the right; below it the fire fades off unevenly
  { const q = []; for (let i = 0; i <= 30; i++) { const x = 330 + i * 24; q.push([x, 599 - Math.max(0, x - 478) * 0.178 + (r() - 0.5) * 9]); } C.def(`<mask id="gnd" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><path d="M-40,-40L1160,-40L1160,${f(q[30][1])}L${q.reverse().map(p => f(p[0]) + ',' + f(p[1])).join('L')}L-40,600Z" fill="#fff" filter="url(#soft)"/></mask>`); }
  C.raw('<g mask="url(#gnd)">');
  // the column: courses of tongues stacked from the crown down, each lower course overlapping the one above it. Its body
  // narrows from the whole file's length at the foot, leans a little downwind, and is torn open at the top.
  const HW = v => 196 - 36 * v + 22 * Math.sin(v * 8 + 0.6), CX = v => 688 + 40 * v + 18 * Math.sin(v * 7), rows = 6;
  for (let j = rows; j >= 0; j--) { const v = j / rows, n = Math.round(11 - 4 * v), L = []; for (let i = 0; i < n; i++) { const e = (i + 0.5 + (r() - 0.5) * 0.9) / n * 2 - 1, edge = Math.abs(e); const bx = CX(v) + e * HW(v); L.push({ b: [bx, 600 - Math.max(0, bx - 478) * 0.178 - 318 * v - r() * 34], a: -87 - e * 8 * (1 - v * 0.4) + (r() - 0.5) * 13, L: (190 + r() * 190) * (1.05 - 0.3 * edge) * (v > 0.9 ? 0.5 + r() * 0.35 : v > 0.7 ? 0.72 : 0.95), w: (92 + r() * 52) * (1 - 0.25 * v) * (1 - 0.25 * edge), s: 14 + r() * 16, ph: r() * 6 }); }
    const mix = (a, b, t) => '#' + [1, 3, 5].map(k => Math.round(parseInt(a.slice(k, k + 2), 16) * (1 - t) + parseInt(b.slice(k, k + 2), 16) * t).toString(16).padStart(2, '0')).join('');
    A.flames(C, L, { cols: [mix('#c87024', '#7a3a14', v), mix('#ee9634', '#c0661e', v), mix('#ffcc70', '#ea983c', v), mix('#fff0c0', '#ffc468', v)], core: 1 - 0.35 * v, glow: 0.25 }); }
  // torn pieces let go above the crown
  A.flames(C, [[600, 128, 50], [668, 62, 58], [764, 34, 50], [836, 92, 62], [892, 176, 44], [520, 236, 40]].map(([x, y, L], i) => ({ b: [x, y], a: -90 + (r() - 0.5) * 40, L, w: L * 0.34, s: 8, ph: i })), { cols: ['#a8561a', '#d87c28', '#f0a850', '#ffd890'], core: 0.6 });
  // ---- the file, far to near, black and solid, burning at the edges
  // 2026-12-22: each of them is the hooded foe, built on its own spine: bent back from the shot, hunched, twisting, arms thrown up. One unit = the foe's height; x to the right.
  const FO = [
    { sp: [[0, 0], [0.0, -0.26], [0.03, -0.5], [0.09, -0.7], [0.13, -0.79]], hd: -12, n: [[-0.17, -0.6], [-0.24, -0.84]], b: null },
    { sp: [[0, 0], [0.0, -0.26], [0.03, -0.5], [0.07, -0.7], [0.11, -0.79]], hd: -14, n: null, b: [[0.22, -0.46], [0.02, -0.56]] },
    { sp: [[0, 0], [0.0, -0.26], [0.02, -0.5], [0.05, -0.71], [0.06, -0.8]], hd: -4, n: null, b: [[0.22, -0.58], [0.25, -0.88]] },
    { sp: [[0, 0], [0.0, -0.26], [0.02, -0.49], [0.08, -0.67], [0.13, -0.74]], hd: 16, face: 1, n: null, b: [[0.19, -0.42], [0.29, -0.3]] },
    { sp: [[0, 0], [0.01, -0.26], [0.04, -0.5], [0.09, -0.71], [0.13, -0.79]], hd: -8, n: null, b: [[0.3, -0.58], [0.34, -0.87]] }];
  const Y = require('../parts_x2'), GR = [1.16, 1.14, 1.12, 1.1, 1.08];
  [4, 3, 2, 1, 0].forEach(i => { const [x, y, h0] = FT[i], h = h0 * GR[i], O = FO[i], sh0 = O.sp[3];
    // the fire behind it: tall tongues standing round its back and over its hood
    A.flames(C, Array.from({ length: 7 }, (_, j) => ({ b: [x + (j - 3) * h * 0.12 + sh0[0] * h * 0.5, y - 4 - (j % 2) * h * 0.2], a: -90 + (j - 3) * 2 + (r() - 0.5) * 12, L: h * (0.85 + r() * 0.5) * (Math.abs(j - 3) > 2 ? 0.75 : 1), w: h * 0.23, s: h * 0.09, ph: r() * 6 })), { cols: ['#b8561a', '#ee9a38', '#ffd27a', '#fff0c0'], glow: 0.3 });
  });
  [4, 3, 2, 1, 0].forEach(i => { const [x, y, h0] = FT[i], h = h0 * GR[i], q = p => [x + p[0] * h, y - 6 + p[1] * h], O = FO[i], sh0 = O.sp[3];
    const M = Y.foe(C, O.sp.map(q), h / 610, O.face || -1, { L: [x - 40, y - h * 0.2], lit: '#ffc070', eyes: i % 2 ? 'open' : 'wide', seed: 3 + i, head: O.hd, glow: 0.06, rimW: Math.max(2.6, h / 80), shadow: false, alw: Math.max(2, h / 105) });
    // burning edges: tongues licking up off its back and front, clear of the hood's face
    { const L = []; for (const [n, o] of [[5, 0.95], [11, 0.95], [16, 0.9], [21, 0.85], [7, -0.95], [13, -0.95]]) { if (i === 3 && n > 11) { r(); r(); r(); r(); r(); continue; } const p = M.at(n + r() * 2, o); L.push({ b: [p[0], p[1] + 5], a: -90 + (r() - 0.5) * 26, L: h * (0.16 + r() * 0.16), w: h * 0.09, s: h * 0.035, ph: r() * 6 }); } A.flames(C, L, { core: 0.9, glow: 0.3 }); }
    // the raised arm comes out from under the cape, over the edge flames, so nothing parts it from the shoulder
    for (const [A2, d] of [[O.b, 0.03], [O.n, -0.03]]) if (A2) M.arm(q([sh0[0] + d, sh0[1] + 0.07]), q(A2[0]), q(A2[1]), O.fist ? 'fist' : 'open', d > 0);
    // fire round its foot: uneven tongues, some hardly there, some to its knee, two or three to a root
    { const G = []; for (let j = 0; j < 6; j++) { const cx = x + ((j + r() * 0.8) / 5 - 0.58) * h * 0.52, big = r(); for (let z = 0; z < 2 + Math.floor(r() * 2); z++) G.push({ b: [cx + (r() - 0.5) * h * 0.1, y + 3 - r() * h * 0.04], a: -90 + (r() - 0.45) * 34, L: h * (0.12 + big * 0.2 + r() * 0.1), w: h * (0.07 + big * 0.06 + r() * 0.04), s: h * 0.04, ph: r() * 6 }); } A.flames(C, G, { core: 0.8, glow: 0.3 }); } });
  C.raw('</g>');
  // the coals and spilt fire along that line
  for (let i = 0; i < 26; i++) { const x = 380 + r() * 560, y = 600 - Math.max(0, x - 478) * 0.178 + (r() - 0.3) * 10; A.halo(C, [x, y], 26 + r() * 30, 0.5); if (i % 2) A.fleck(C, [x, y], 1.4 + r() * 2, [0, -1], 2); }
  for (let i = 0; i < 46; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.6, d = 170 + r() * 330, p = [690 + Math.cos(a) * d * 1.05, 400 + Math.sin(a) * d]; if (p[1] < 6 || p[1] > 560) continue; A.fleck(C, p, 1.2 + r() * r() * 4, [Math.cos(a), Math.sin(a) - 0.4], 3 + r() * 2); }
  // ---- him: small, leaning back from the heat, the light on his front
  const s = 0.37, o = { at: [196, 594 - 304 * 0.37], scale: s, bow: 'loosed' }; C.raw('<ellipse cx="180" cy="596" rx="90" ry="9" fill="#000" opacity="0.6" filter="url(#soft)"/><path d="M212,596L40,612L20,612L150,594Z" fill="#000" opacity="0.4" filter="url(#soft)"/>');
  A.hero(C, { torso: -9, head: -4 }, o).put();
  return C.svg();
};
