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
  const FT = [[494, 602, 292], [636, 574, 246], [738, 553, 212], [818, 538, 186], [882, 527, 166]], at = t => { const i = Math.min(3, Math.floor(t * 4)), q = t * 4 - i, a = FT[i], b = FT[i + 1]; return [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * q); };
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
  Object.assign(hy.FOE_POSES, { pv_b1: { lean: -22, head: -34 }, pv_b2: { lean: -3, head: 14 }, pv_b3: { lean: -8, head: 6 }, pv_b4: { lean: 14, head: -10 }, pv_b5: { lean: -4, head: -18 } });
  const FF = [];
  [4, 3, 2, 1, 0].forEach(i => { const [x, y, h] = FT[i], k = h / 600;
    A.flames(C, Array.from({ length: 6 }, (_, j) => ({ b: [x + (j - 2.5) * h * 0.13, y - 4], a: -90 + (r() - 0.5) * 14, L: h * (0.75 + r() * 0.55) * (Math.abs(j - 2.5) > 2 ? 0.7 : 1), w: h * 0.23, s: 14 * k * 2, ph: r() * 6 })), { cols: ['#c0661c', '#ee9a38', '#ffd27a', '#fff0c0'], glow: 0.3 });
    // drawn here, not by darkFoe: its foot melts into the fire (no closed outline there), its rim only above the hem
    const F = hy.foe(C, ['pv_b1', 'pv_b2', 'pv_b3', 'pv_b4', 'pv_b5'][i], { at: [x, y], h, measure: true }); FF.push(F);
    { const id = 'ft' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(y - h * 0.2)}" x2="0" y2="${f(y - h * 0.03)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="url(#${id})"/></mask>`);
      if (F.cloak) { C.raw(`<g mask="url(#${id}m)">`); F.dress(C, { col: '#0b0605', rim: '#ffb050', lw: 3.4, op: 0.85 }); C.raw('</g>'); } else C.raw(`<g mask="url(#${id}m)"><path d="${K.smooth(F.outline, true, 0.75)}" fill="#0b0605" stroke="#ffb050" stroke-width="3.4"/></g>`); }
    // burning edges: small tongues licking up off its outline, never over the eyes
    const E = F.outline.filter(p => p[1] < y - h * 0.08 && Math.hypot(p[0] - F.head[0], p[1] - F.head[1]) > h * 0.09), L = []; for (let j = 0; j < 7; j++) { const a = Math.floor(r() * (E.length - 1)), p = E[a], q = E[a + 1], t = r(), b = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > h * 0.5) continue; L.push({ b: [b[0], b[1] + 4], a: -90 + (r() - 0.5) * 30, L: h * (0.18 + r() * 0.2), w: h * 0.085, s: 9, ph: r() * 6 }); }
    A.flames(C, L, { core: 0.9, glow: 0.3 });
    // fire round its foot: uneven tongues, some hardly there, some to its waist, leaning together, two or three to a root
    { const G = []; for (let j = 0; j < 5; j++) { const cx = x + (r() * 1.1 - 0.55) * h * 0.5, big = r(); for (let q = 0; q < 2 + Math.floor(r() * 3); q++) G.push({ b: [cx + (r() - 0.5) * h * 0.12, y + 2 - r() * h * 0.05], a: -90 + (r() - 0.45) * 44, L: h * (0.08 + big * 0.3 + r() * 0.1), w: h * (0.05 + big * 0.1 + r() * 0.05), s: 6 + big * 12, ph: r() * 6 }); } A.flames(C, G, { core: 0.75, glow: 0.3 }); } });
  C.raw('</g>');
  // the coals and spilt fire along that line
  for (let i = 0; i < 26; i++) { const x = 380 + r() * 560, y = 600 - Math.max(0, x - 478) * 0.178 + (r() - 0.3) * 10; A.halo(C, [x, y], 26 + r() * 30, 0.5); if (i % 2) A.fleck(C, [x, y], 1.4 + r() * 2, [0, -1], 2); }
  // every hood stands clear of the fire: its own outline again, down to the collar, fading into the body, then its eyes
  { const DK = require('../../dyn_kit'); FF.forEach((F, q) => { const id = 'hd' + C.id_(), R = 118 * F.s; C.def(`<radialGradient id="${id}g" gradientUnits="userSpaceOnUse" cx="${f(F.head[0])}" cy="${f(F.head[1] - 14 * F.s)}" r="${f(R)}"><stop offset="0.72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><circle cx="${f(F.head[0])}" cy="${f(F.head[1] - 14 * F.s)}" r="${f(R)}" fill="url(#${id}g)"/></mask>`);
    if (F.cloak) { C.raw(`<g mask="url(#${id})">`); F.dress(C, { col: '#0b0605', rim: '#ffb050', lw: 3, op: 0.85 }); C.raw('</g>'); } else C.raw(`<g mask="url(#${id})"><path d="${K.smooth(F.outline, true, 0.75)}" fill="#0b0605" stroke="#ffb050" stroke-width="3"/></g>`); require('../parts_al').foeEyes(C, F);
    A.flames(C, [-1, 0.2, 1].map(e => ({ b: [F.top[0] + e * 30 * F.s, F.top[1] + (6 + Math.abs(e) * 14) * F.s], a: -90 + e * 10, L: (90 + r() * 90) * F.s, w: 40 * F.s, s: 7, ph: r() * 6 })), { core: 0.9, glow: 0.3 }); }); }
  for (let i = 0; i < 46; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.6, d = 170 + r() * 330, p = [690 + Math.cos(a) * d * 1.05, 400 + Math.sin(a) * d]; if (p[1] < 6 || p[1] > 560) continue; A.fleck(C, p, 1.2 + r() * r() * 4, [Math.cos(a), Math.sin(a) - 0.4], 3 + r() * 2); }
  // ---- him: small, leaning back from the heat, the light on his front
  const s = 0.37, o = { at: [196, 594 - 304 * 0.37], scale: s, bow: 'loosed' }; C.raw('<ellipse cx="180" cy="596" rx="90" ry="9" fill="#000" opacity="0.6" filter="url(#soft)"/><path d="M212,596L40,612L20,612L150,594Z" fill="#000" opacity="0.4" filter="url(#soft)"/>');
  A.hero(C, { torso: -9, head: -4 }, o).put();
  return C.svg();
};
