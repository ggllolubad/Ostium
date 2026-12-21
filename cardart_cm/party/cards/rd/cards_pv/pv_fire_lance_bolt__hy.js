'use strict';
// Fire-Lance Bolt. SKYWARD (new, no figure): low, looking up along a bolt climbing over us to the upper left.
// Chain: a long bolt with a fire-lance bound to it (a bamboo tube pasted round with paper) -> it has driven through two foes,
// on one line behind it, each with a burning hole, both alight -> the tube jets flame forward past the iron head; sparks and
// smoke roll back along the shaft.
// 3D: the flight line runs from the foes (deep, lower right) to the head (near, upper left); the holes sit on that line.
// Layers: floor glow -> far foe -> near foe -> trail between them and the tail -> smoke -> shaft + vanes -> tube -> twine ->
// jet -> head -> sparks.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_fire_lance_bolt', { land: [250, 170] }), r = A.rng11(15);
  const Dp = (q, c = true) => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  const tp = [206, 150], tl = [812, 380], d = [tp[0] - tl[0], tp[1] - tl[1]], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], Q = (a, o = 0) => [tp[0] - u[0] * a - n[0] * o, tp[1] - u[1] * a - n[1] * o], deg = Math.atan2(u[1], u[0]) * 180 / Math.PI, yL = x => tl[1] + (x - tl[0]) * d[1] / d[0];   // +o = below the shaft
  S.floorFade(C, 540, { col: '#2a2019', op: 0.9, band: 70 });
  // ---- the two foes, a burnt hole each on the bolt's line
  Object.assign(hy.FOE_POSES, { pv_f1: { lean: -17, head: -24 }, pv_f2: { lean: 12, head: 24 } });
  A.halo(C, [960, 520], 300, 0.6);
  for (const [ps, x, h, s] of [['pv_f2', 1046, 268, 0.85], ['pv_f1', 906, 352, 1.15]]) { const c = [x, yL(x)], m = hy.foe(C, ps, { at: [0, 0], h, measure: true }), at = [c[0] - m.chest[0] - 8 * s, c[1] - m.chest[1] - 6 * s];
    C.raw(`<ellipse cx="${f(at[0])}" cy="${f(at[1])}" rx="${f(h * 0.24)}" ry="${f(h * 0.04)}" fill="#000" opacity="0.6" filter="url(#soft)"/>`); const F = A.blackFoe(C, ps, { at, h }, { rim: '#ffb060', op: 0.9 }); A.burntHole(C, c, u, s * 0.95, { seed: h > 300 ? 5 : 9, flaps: false });
    const E = F.outline.filter(p => p[1] < at[1] - h * 0.12 && Math.hypot(p[0] - F.head[0], p[1] - F.head[1]) > h * 0.13), fl = []; for (let i = 0; i < 22; i++) { const j = Math.floor(r() * (E.length - 1)), a = E[j], b = E[j + 1], t = r(); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > h * 0.4) continue; const p = A.lerp2(A.lerp2(a, b, t), c, 0.03); fl.push({ b: [p[0], p[1] + 6], a: -90 + (r() - 0.5) * 34, L: h * (0.1 + r() * 0.22), w: h * (0.05 + r() * 0.05), s: 8, ph: r() * 6 }); }
    A.flames(C, fl, { core: 0.9 }); require('../parts_al').foeEyes(C, F); }
  // what hangs in the air along the line it came by
  for (let i = 0; i < 26; i++) { const x = 822 + r() * 230, y = yL(x) + (r() - 0.5) * 20; A.fleck(C, [x, y], 1.2 + r() * 2.4, u, 4); }
  // ---- smoke rolling back over the shaft from the muzzle
  A.smokeMass(C, Array.from({ length: 14 }, (_, i) => { const a = 70 + i * 40, p = Q(a, -30 - i * 4.4 - Math.sin(i * 1.7) * 20 - r() * 20); return [p[0], p[1], 20 + i * 2.6 + r() * 26, r()]; }), { fire: Q(60, 10), reach: 360, op: 0.62 });
  A.halo(C, Q(20, 10), 300, 0.9);
  // ---- the shaft and its vanes
  const wood = { base: '#8a6238', dark: '#2e1a0c', lite: '#d8aa6c', edge: '#ffe0a8' };
  const vane = (sg, k) => { const v = [Q(l - 150, sg * 9), Q(l - 96, sg * 34 * k), Q(l - 30, sg * 50 * k), Q(l + 4, sg * 47 * k), Q(l - 8, sg * 8)], c = sg < 0 ? '#e0cf9e' : '#9c8860'; C.cel(K.smooth(v, true, 0.3), c, { w: 3.2, tone: 0.16, hatch: 0.1, rough: false }); for (let i = 0; i < 9; i++) C.raw(`<path d="M${Q(l - 14 - i * 14, sg * 9).map(f)}L${Q(l + 2 - i * 14.5, sg * (44 - i * 3.4) * k).map(f)}" stroke="#5a4628" stroke-width="1.4" opacity="0.6"/>`); };
  vane(1, 0.95); A.fbar(C, [Q(66), Q(240), Q(430), Q(l)], [25, 23, 20, 17], { pal: wood, t: 6, down: [0, 1], grain: 12, dents: 3, seed: 4 }); vane(-1, 1);
  { const m = [Q(l - 4, 1), Q(l - 60, 3), Q(l - 150, 2)]; C.raw(`<path d="${Dp(m, false)}" stroke="${INK}" stroke-width="8"/><path d="${Dp(m, false)}" stroke="#d8c490" stroke-width="5"/>`); C.raw(`<path d="M${Q(l, -9).map(f)}L${Q(l + 12, -6).map(f)}L${Q(l + 4, 0).map(f)}L${Q(l + 12, 6).map(f)}L${Q(l, 9).map(f)}Z" fill="#4a2e18" stroke="${INK}" stroke-width="2.4"/>`); }
  // ---- the tube: bamboo inside, pasted paper round it; nodes swelling through; the seam running along; scorched muzzle
  const m0 = 104, m1 = 420, cO = 50, rT = 33, prof = a => rT + (Math.abs(a - 205) < 13 || Math.abs(a - 320) < 13 ? 4.5 : 0), up = [], dn = []; for (let a = m0; a <= m1; a += 6) { up.push(Q(a, cO - prof(a))); dn.unshift(Q(a, cO + prof(a))); }
  const tube = K.smooth(up.concat(dn), true, 0.6), tg = 'tb' + C.id_(), a0 = Q(250, cO - rT), b0 = Q(250, cO + rT), a1 = Q(m0, cO), b1 = Q(m1, cO);
  C.def(`<linearGradient id="${tg}" gradientUnits="userSpaceOnUse" x1="${f(a0[0])}" y1="${f(a0[1])}" x2="${f(b0[0])}" y2="${f(b0[1])}"><stop offset="0" stop-color="#8a6a3c"/><stop offset="0.28" stop-color="#e2c68c"/><stop offset="0.62" stop-color="#a07c48"/><stop offset="1" stop-color="#33200f"/></linearGradient><linearGradient id="${tg}s" gradientUnits="userSpaceOnUse" x1="${f(a1[0])}" y1="${f(a1[1])}" x2="${f(b1[0])}" y2="${f(b1[1])}"><stop offset="0" stop-color="#080402" stop-opacity="1"/><stop offset="0.12" stop-color="#1a0c05" stop-opacity="0.85"/><stop offset="0.34" stop-color="#3a1c0a" stop-opacity="0"/></linearGradient><clipPath id="${tg}c"><path d="${tube}"/></clipPath>`);
  C.raw(`<path d="${tube}" fill="url(#${tg})" stroke="${INK}" stroke-width="3.6"/><g clip-path="url(#${tg}c)">`);
  for (const a of [205, 320]) for (const [da, c, wd, o] of [[-9, '#3a2410', 3, 0.7], [-4, '#ffe8b8', 2.2, 0.6], [9, '#3a2410', 4, 0.6]]) C.raw(`<path d="M${Q(a + da, cO - 42).map(f)}Q${Q(a + da + 9, cO).map(f)} ${Q(a + da, cO + 42).map(f)}" stroke="${c}" stroke-width="${wd}" fill="none" opacity="${o}"/>`);
  // the paper: a long lapped seam, overlapped edges going round, wrinkles, old brush-marks of paste
  { const sm = []; for (let a = m0; a <= m1; a += 14) sm.push(Q(a, cO - 9 + Math.sin(a * 0.09) * 2.4 + (r() - 0.5) * 2)); C.raw(`<path d="${Dp(sm, false)}" stroke="#2e1a0a" stroke-width="3" fill="none" opacity="0.75"/><path d="${Dp(sm, false)}" stroke="#fff0c8" stroke-width="1.6" fill="none" opacity="0.6" transform="translate(-1,-3)"/>`); }
  for (const a of [160, 262, 372]) C.raw(`<path d="M${Q(a, cO - 42).map(f)}Q${Q(a + 12, cO - 6).map(f)} ${Q(a + 30, cO + 42).map(f)}" stroke="#3a2410" stroke-width="2.2" fill="none" opacity="0.6"/>`); for (let i = 0; i < 34; i++) { const a = m0 + r() * 310, o = cO + (r() - 0.5) * 56; C.raw(`<path d="M${Q(a, o).map(f)}L${Q(a + 14 + r() * 34, o + (r() - 0.5) * 6).map(f)}" stroke="${r() < 0.5 ? '#fff0c8' : '#4a3018'}" stroke-width="${f(0.8 + r())}" opacity="0.35"/>`); }
  C.raw(`<path d="${tube}" fill="url(#${tg}s)"/></g>`);
  { const cc = Q(m0, cO), id = 'mz' + C.id_(); C.def(`<radialGradient id="${id}"><stop offset="0" stop-color="#fff6d8"/><stop offset="0.5" stop-color="#ffb040"/><stop offset="1" stop-color="#6a2208"/></radialGradient>`); C.raw(`<ellipse cx="${f(cc[0])}" cy="${f(cc[1])}" rx="15" ry="35" transform="rotate(${f(deg)} ${f(cc[0])} ${f(cc[1])})" fill="#0c0603" stroke="${INK}" stroke-width="3"/><ellipse cx="${f(cc[0] - 1)}" cy="${f(cc[1])}" rx="10" ry="25" transform="rotate(${f(deg)} ${f(cc[0])} ${f(cc[1])})" fill="url(#${id})"/>`); for (let i = 0; i < 9; i++) { const o = cO + (i - 4) * 7.4; C.raw(`<path d="M${Q(m0 + 2, o).map(f)}L${Q(m0 + 10 + r() * 24, o + (r() - 0.5) * 6).map(f)}" stroke="#ff8a2c" stroke-width="1.8" opacity="${f(0.4 + r() * 0.5)}" stroke-linecap="round"/>`); } }
  { const e = Q(m1, cO); C.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="12" ry="32" transform="rotate(${f(deg)} ${f(e[0])} ${f(e[1])})" fill="#6a4c28" stroke="${INK}" stroke-width="3"/><ellipse cx="${f(e[0] + 1)}" cy="${f(e[1])}" rx="6" ry="20" transform="rotate(${f(deg)} ${f(e[0])} ${f(e[1])})" fill="#2a180a"/>`); }
  // ---- twine: many close turns round shaft and tube both, crossed once, tied off, the ends flying back
  const twine = (a, m, sd) => { const q = A.rng11(sd), top = -15, bot = cO + rT + 5, turn = (x, sk, w = 6.6) => { const p = [Q(x + sk, top), Q(x + 9 + sk * 0.5, cO * 0.32), Q(x + 11, cO + 6), Q(x, bot)], dd = K.smooth(p, false, 0.8); C.raw(`<path d="${dd}" stroke="#1e1208" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round"/><path d="${dd}" stroke="#a8884e" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${dd}" stroke="#ead29a" stroke-width="${f(w * 0.34)}" fill="none" stroke-linecap="round" transform="translate(-1.4,-1.2)" stroke-dasharray="5 4"/>`); };
    for (let i = 0; i < m; i++) turn(a + i * 7.4 + (q() - 0.5) * 2, (q() - 0.5) * 7); turn(a - 3, m * 7.4 + 4, 6); turn(a + m * 7.4, -m * 7.4 - 2, 6);
    const k0 = Q(a + m * 3.7, 16); S.knot(C, k0, 9, deg); for (const [o, L] of [[-18, 62], [10, 48]]) A.cord(C, A.curve([k0, [k0[0] - u[0] * L * 0.5, k0[1] - u[1] * L * 0.5 + o * 0.7], [k0[0] - u[0] * L, k0[1] - u[1] * L + o + 8]], 10), { w: 4, col: '#b89a60', fray: true }); };
  twine(142, 6, 3); twine(276, 7, 5); twine(382, 5, 8);
  // ---- the jet, hard and narrow, forward past the head; then the head, over it
  { const o0 = Q(m0 - 6, cO), J = Array.from({ length: 22 }, (_, i) => ({ b: [o0[0] - u[0] * r() * 14 + n[0] * (r() - 0.5) * 34, o0[1] - u[1] * r() * 14 + n[1] * (r() - 0.5) * 34], a: deg + (r() - 0.5) * 26 + 3, L: 130 + r() * 270, w: 26 + r() * 26, s: 10 + r() * 14, ph: r() * 6 })); A.flames(C, J, { core: 1, glow: 0.5 }); }
  const po = [[-46, 0], [34, -31], [72, -14], [72, 14], [34, 31]], hd = po.map(([a, o]) => Q(a, o)); C.cel(Dp([Q(60, -14), Q(96, -16), Q(96, 16), Q(60, 14)]), '#50565c', { w: 3, tone: 0.2, hatch: 0.1, rough: false }); C.cel(Dp(hd), '#8e959c', { w: 3.4, tone: 0.1, hatch: 0, rough: false, shadow: Dp([Q(-46, 0), Q(80, 0), Q(80, 40), Q(20, 40)]) }); C.raw(`<path d="M${Q(-44, 0).map(f)}L${Q(70, 0).map(f)}" stroke="#23272c" stroke-width="2.2"/><path d="M${Q(-40, -2).map(f)}L${Q(33, -28).map(f)}" stroke="#fff4dc" stroke-width="3"/><path d="M${Q(-36, 5).map(f)}L${Q(33, 28).map(f)}" stroke="#ff9a3a" stroke-width="3.4" opacity="0.9"/>`);
  // ---- sparks: forward out of the jet, and rolling back along the shaft
  for (let i = 0; i < 20; i++) { const a = (deg + (r() - 0.5) * 50) * Math.PI / 180, D = 90 + r() * 260, p = Q(m0, cO); A.fleck(C, [p[0] + Math.cos(a) * D, p[1] + Math.sin(a) * D], 1.2 + r() * 2.6, [Math.cos(a), Math.sin(a)], 4); }
  for (let i = 0; i < 40; i++) { const a = 90 + Math.pow(r(), 1.3) * 560, p = Q(a, (r() - 0.45) * (70 + a * 0.24)); A.fleck(C, p, 1 + r() * r() * 3.6, [-u[0] * -1, -u[1] * -1 - 0.1], 5); }
  return C.svg();
};
