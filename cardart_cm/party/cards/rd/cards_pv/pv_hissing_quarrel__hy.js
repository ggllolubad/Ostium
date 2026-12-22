'use strict';
// Hissing Quarrel. BURST (new, no figure): side-on, close; cold light at the hit.
// Chain: a bolt carrying holy water in a sleeve of waxed linen, from the left -> it strikes foe one at the chest -> the
// sleeve splits and peels back in strips -> the water is thrown on, forward and low, torn into ropes and round drops ->
// only its outer spray reaches foe two, well behind.
// 3D: foe one close, cut by the frame's foot, folding over the hit; the burst leaves the split and passes on both sides of
// it: a part behind the body (drawn first), the heavier part in front and below. Foe two far off on the same line.
// Layers: floor -> foe two -> spray on it -> water behind -> foe one -> water in front -> bolt -> sleeve strips -> backsplash.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_hissing_quarrel', { land: [430, 290] }), r = A.rng11(33), hit = [424, 300], bd = [0.984, 0.178];
  S.floorFade(C, 500, { col: '#1c2228', op: 0.92, band: 100 });
  // ---- foe two, far off
  Object.assign(hy.FOE_POSES, { pv_fold: { lean: 15, head: 34 }, pv_far: { lean: -7, head: -14 } });
  C.raw('<ellipse cx="1000" cy="556" rx="80" ry="11" fill="#000" opacity="0.55" filter="url(#soft)"/>');
  // it throws up an arm against the spray
  A.sleeve(C, [1010, 344], [1052, 306], [1040, 262], 0.48, { col: '#07090c', rim: '#9ac8e4', op: 0.6, hand: 'open', drop: 0, lw: 2.4 });
  const F2 = A.darkFoe(C, 'pv_far', { at: [992, 556], h: 292 }, { rim: '#9ac8e4', op: 0.6 });
  // ---- water: a tongue of it from p along a, tapering, waving, breaking into drops along its own line under gravity
  const throwW = (p, a, L, w, { op = 0.6, drops = 5, g = 0.00082, bright = 1 } = {}) => { const N = 18, ph = r() * 6, sw = 10 + r() * 22, ax = Math.cos(a), ay = Math.sin(a), at = t => { const s = L * t, o = Math.sin(t * 4.2 + ph) * sw * Math.sin(Math.min(1.57, t * 2.6)); return [p[0] + ax * s - ay * o, p[1] + ay * s + ax * o + g * s * s]; }, up = [], dn = [], ce = [];
    for (let i = 0; i <= N; i++) { const t = i / N, c = at(t * 0.74), c2 = at(t * 0.74 + 0.01), l = Math.hypot(c2[0] - c[0], c2[1] - c[1]) || 1, n = [-(c2[1] - c[1]) / l, (c2[0] - c[0]) / l], q = w * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.12))) * Math.pow(1 - t, 0.62) * (0.85 + 0.3 * Math.sin(t * 13 + ph)) / 2 + 0.8; up.push([c[0] + n[0] * q, c[1] + n[1] * q]); dn.unshift([c[0] - n[0] * q, c[1] - n[1] * q]); ce.push([c, n, q]); }
    const d = K.smooth(up.concat(dn), true, 0.8), id = 'wt' + C.id_(), m = ce[7]; C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(m[0][0] - m[1][0] * m[2])}" y1="${f(m[0][1] - m[1][1] * m[2])}" x2="${f(m[0][0] + m[1][0] * m[2])}" y2="${f(m[0][1] + m[1][1] * m[2])}"><stop offset="0" stop-color="#cdeeff"/><stop offset="0.45" stop-color="#6cb8ea"/><stop offset="1" stop-color="#2e78b0"/></linearGradient>`);
    C.raw(`<path d="${d}" fill="#7cc4f4" opacity="${f(op * 0.45)}" filter="url(#soft)"/><path d="${d}" fill="url(#${id})" opacity="${f(op)}"/>`);
    for (let j = 0; j < Math.max(1, Math.round(w / 24)); j++) { const o = (r() - 0.5) * 1.3, i0 = 1 + Math.floor(r() * 5), i1 = Math.min(N - 1, i0 + 6 + Math.floor(r() * 7)); C.raw(`<path d="${K.smooth(ce.slice(i0, i1).map(([c, n, q]) => [c[0] + n[0] * q * o, c[1] + n[1] * q * o]), false, 0.8)}" stroke="#e8f8ff" stroke-width="${f(1 + r() * 2)}" fill="none" opacity="${f(0.75 * bright)}" stroke-linecap="round"/>`); }
    for (let j = 0; j < drops; j++) { const t = 0.62 + 0.46 * (j + r() * 0.9) / drops, c = at(t), c2 = at(t + 0.01), R = Math.max(2.2, w * (0.17 - 0.09 * (j / drops)) * (0.7 + r() * 0.6)); { const nb = 1 + Math.floor(r() * 3); for (let q = 0; q < nb; q++) A.bead(C, [c[0] + (r() - 0.5) * w * 0.9, c[1] + (r() - 0.4) * w * 0.9], q ? 1 + r() * 2 : Math.min(8.5, R * (0.3 + r() * r() * 0.9)), [c2[0] - c[0], c2[1] - c[1]], { op: 0.85, long: 1.1 + r() * 0.6 }); } } };
  // the part that goes round behind the body: high, thinner, ragged
  for (const [a, L, w] of [[-0.62, 200, 22], [-0.36, 330, 34], [-0.16, 420, 26], [0.02, 360, 40]]) throwW([hit[0] + 60, hit[1] - 14], a, L, w, { op: 0.42, drops: 6 });
  // ---- foe one
  A.halo(C, [hit[0] - 10, hit[1]], 250, 0.85, '#7cc8ff');
  // both hands thrown out by the blow: the far one up past its hood, the near one clutching at the shaft
  A.sleeve(C, [556, 330], [652, 226], [622, 132], 1.08, { col: '#07090c', rim: '#9ac8e4', op: 0.8, hand: 'open', drop: 0 });
  const h = 800, F1 = A.blackFoe(C, 'pv_fold', { at: [590, 890], h }, { col: '#07090c', rim: '#9ac8e4', op: 0.85 });
  { const cid = 'f1' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(F1.outline, true, 0.75)}"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})">`); for (const [q, o] of [['M470,300Q560,330 640,470', 0.3], ['M470,318Q530,400 560,612', 0.32], ['M462,330Q486,440 480,612', 0.3]]) C.raw(`<path d="${q}" stroke="#a8daf4" stroke-width="2.4" fill="none" opacity="${o}" stroke-linecap="round"/>`); C.raw('</g>'); }
  A.sleeve(C, [508, 392], [416, 500], [330, 418], 1.12, { col: '#0a0d11', rim: '#9ac8e4', op: 0.85, hand: 'open', drop: 26, flip: true });
  // ---- the heart of the burst, then the heavy part: forward and low, in front of the body
  // the water leaves the wound past the head in separate ropes, none like its neighbour: heavy ones low, thin ones between, gaps
  const o0 = [hit[0] + 52, hit[1] + 12];
  for (const [a, L, w, dr] of [[1.32, 130, 20, 4], [1.08, 300, 52, 7], [0.93, 170, 20, 4], [0.74, 430, 78, 10], [0.62, 210, 26, 5], [0.47, 540, 64, 11], [0.36, 270, 30, 6], [0.2, 610, 50, 11], [0.05, 320, 28, 6], [-0.24, 190, 15, 4]]) throwW([o0[0] + (r() - 0.5) * 12, o0[1] + (r() - 0.4) * 22], a, L, w, { op: 0.7, drops: dr });
  C.raw(`<ellipse cx="${o0[0] + 34}" cy="${o0[1] + 18}" rx="46" ry="27" transform="rotate(28 ${o0[0] + 34} ${o0[1] + 18})" fill="#bfe8ff" opacity="0.6" filter="url(#soft)"/>`);
  // outer spray: round drops thinning out as far as foe two, a few breaking on its front
  for (let i = 0; i < 170; i++) { const a = 0.22 + (r() + r() - 1) * 0.62, D = 190 + Math.pow(r(), 0.8) * 430, p = [hit[0] + Math.cos(a) * D, hit[1] + Math.sin(a) * D + 0.00045 * D * D]; if (p[1] > 606 || p[0] > 1010) continue; A.bead(C, p, 0.9 + Math.pow(r(), 4) * 7 * (1.25 - D / 700), [Math.cos(a), Math.sin(a) + D * 0.0008], { op: 0.8, long: 1.1 + r() * 0.6 }); }
  for (const [x, y, s, sd] of [[958, 392, 1.1, 3], [950, 446, 1.4, 5], [964, 494, 1, 8]]) { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 - 0.5 + (r() - 0.5) * 2.4, D = (6 + r() * 26) * s; A.bead(C, [x + Math.cos(a) * D, y + Math.sin(a) * D * 0.8], 0.8 + r() * r() * 2.8, [Math.cos(a), Math.sin(a)], { long: 1.5 }); } C.raw(`<path d="M${x + 4},${y}q3,20 -1,${f(30 + r() * 24)}" stroke="#a8daf4" stroke-width="2.2" fill="none" opacity="0.6" stroke-linecap="round"/>`); }
  AL.foeEyes(C, F2); AL.foeEyes(C, F1);
  // ---- the bolt, its head gone in; the sleeve still tied on behind, split open at the front
  const tip = [hit[0] + 50, hit[1] + 9], Lb = 452, n = [-bd[1], bd[0]], T = (a, o = 0) => [tip[0] - bd[0] * a + n[0] * o, tip[1] - bd[1] * a + n[1] * o];
  // the sleeve: thin waxed linen, still tied on just behind the head; it has split along its length and streams back down the
  // shaft in long ragged strips; what was under the far one goes behind the shaft, the near ones cross in front
  const strip = (pts, w, lit, sd) => { const q = A.rng11(sd), N = 34, c = A.curve(pts.map(p => T(...p)), N), U = [], D = []; c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nn = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], t = i / N, k = w * (0.62 + 0.5 * Math.sin(t * 6.4 + sd)) * (1 - 0.5 * t) * 0.5 + 1.5, n0 = i > 2 && q() < 0.24 ? 0.45 : 1, n1 = i > 2 && q() < 0.3 ? 0.4 : 1; U.push([p[0] + nn[0] * k * n0, p[1] + nn[1] * k * n0]); D.unshift([p[0] - nn[0] * k * n1, p[1] - nn[1] * k * n1]); });
    const e = c[N], d = [e[0] - c[N - 3][0], e[1] - c[N - 3][1]], dl = Math.hypot(...d) || 1, end = [0.2, 0.5, 0.8].map((t, m) => { const p = A.lerp2(U[N], D[0], t); return [p[0] + d[0] / dl * [16, -4, 9][m], p[1] + d[1] / dl * [16, -4, 9][m]]; }), dd = K.smooth([...U, ...end, ...D], true, 0.35), id = 'sp' + C.id_(), m = [0, 0.2, 0.42, 0.62, 0.82, 1], cc = lit ? ['#8a7844', '#f0e4b4', '#a89458', '#e8daa4', '#907c46', '#d8c88e'] : ['#5a4c28', '#a8965c', '#6a5a30', '#94824c', '#5c4e2a', '#84723e'];
    C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(c[0][0])}" y1="${f(c[0][1])}" x2="${f(e[0])}" y2="${f(e[1])}">${m.map((t, i) => `<stop offset="${t}" stop-color="${cc[i]}"/>`).join('')}</linearGradient>`); C.raw(`<path d="${dd}" fill="url(#${id})" stroke="${INK}" stroke-width="2" stroke-linejoin="round" opacity="0.96"/>`);
    for (const o of [0.3, 0.62]) C.raw(`<path d="${K.smooth(U.map((p, i) => A.lerp2(p, D[N - i], o + 0.12 * Math.sin(i * 0.5 + sd))).slice(2, N - 2), false, 0.7)}" stroke="${o < 0.5 ? '#fffbe4' : '#5a4a24'}" stroke-width="1.5" fill="none" opacity="0.6"/>`); for (let i = 0; i < 4; i++) { const p = D[Math.floor(q() * (N - 6))]; C.raw(`<path d="M${p.map(f)}q${f(-6 - q() * 8)},${f(2 + q() * 4)} ${f(-12 - q() * 14)},${f((q() - 0.3) * 10)}" stroke="#d8c890" stroke-width="1.2" fill="none" opacity="0.8"/>`); } for (let i = 0; i < 3; i++) { const p = D[Math.floor(q() * (N - 4))]; A.bead(C, [p[0] + q() * 6, p[1] + 6 + q() * 16], 1.6 + q() * 2.6, [0, 1], { long: 1.4 }); } };
  strip([[128, -9], [172, -36], [236, -26], [300, -58], [380, -44]], 27, false, 4);
  A.bolt(C, tip, bd, Lb, { w: 21, keep: [14, Lb], vane: '#d8cba4' });
  C.raw(`<path d="M${T(96, -7).map(f)}L${T(300, -6).map(f)}" stroke="#d4f0ff" stroke-width="3" opacity="0.55" stroke-linecap="round"/>`);   // the shaft running wet
  strip([[126, 8], [174, 34], [234, 20], [296, 50], [366, 36], [424, 60]], 33, true, 7); strip([[130, -6], [162, -2], [214, 12], [260, -8], [316, 4]], 19, true, 11);
  for (const a2 of [122, 130, 138]) { const p = [T(a2, -15), T(a2 - 4, 0), T(a2, 15)]; C.raw(`<path d="${K.smooth(p, false, 0.9)}" stroke="#1e1408" stroke-width="8.6" fill="none" stroke-linecap="round"/><path d="${K.smooth(p, false, 0.9)}" stroke="#a88a58" stroke-width="5.4" fill="none" stroke-linecap="round" stroke-dasharray="6 2"/>`); }
  // the iron biting: its point gone into a split in the cloak, the lips of the split lit wet, the near lip over the point
  { const sl = K.smooth([T(26, -22), T(15, -12), T(9, 0), T(13, 13), T(24, 24), T(14, 14), T(3, 1), T(8, -12)], true, 0.6); C.raw(`<path d="${sl}" fill="#020304" stroke="#c4e8fc" stroke-width="2.2" stroke-linejoin="round"/>`); for (const [w, L] of [[-13, 26], [12, 30], [18, 20]]) C.raw(`<path d="M${T(6, w).map(f)}L${T(6 - L, w * 1.9).map(f)}" stroke="#a8daf4" stroke-width="1.8" opacity="0.55" stroke-linecap="round"/>`); }
  // backsplash: a little thrown back off the strike
  for (const [a, L, w] of [[-1.5, 110, 11], [1.62, 130, 12]]) throwW([hit[0] + 36, hit[1] + (a < 0 ? -18 : 32)], a, L, w, { op: 0.6, drops: 4, g: 0.001 });
  return C.svg();
};
