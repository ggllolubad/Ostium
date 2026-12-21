'use strict';
// Torch the Rafters. STAND (2/2, tiny): the camera on the barn floor, looking up its length into the timber.
// Chain: he stands in the far doorway, bow loosed -> his burning bolt is stuck in a rafter -> the thatch round it has
// burnt through, a ragged hole glowing at its rim, night beyond -> it comes down in burning bundles -> three foes under
// it: one crouched with an arm over its head, one lurching back with a hand thrown out, one running bent double.
// 3D: one projection (PR): camera 1 m up, looking down the barn. Half-width 4 m, eaves 3 m, ridge 5.6 m, gable at 11 m.
// Trusses at Z 8.8, 6.8, 4.8: principal rafters from wall-plate to ridge, tie beam between their feet, king post from the
// tie to the ridge. Purlins run the length on the rafters; battens and thatch lie on the purlins. The hole is in the left
// slope between the trusses at 4.8 and 6.8; the bundles fall plumb from under it. Foes 1.8 m tall at Z 3.4-4.3.
// Layers: slopes (battens, straw) -> hole -> walls, gable, door, him -> purlins -> trusses far to near -> bolt -> rim fire
// -> foes and thatch by depth -> embers.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_torch_the_rafters', { land: [440, 230] }), r = A.rng11(41);
  const yh = 446, FL = 600, PR = (X, Y, Z) => [560 + FL * X / Z, yh - FL * (Y - 1) / Z], W = 4, EV = 3, RG = 5.6, ZG = 11, ZN = 1.7, SL = (s, k) => [s * W * k, RG - (RG - EV) * k];   // k: 0 ridge .. 1 eaves
  const Dp = (q, c = true) => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : ''), R3 = (s, k, Z) => { const [x, y] = SL(s, k); return PR(x, y, Z); };
  C.raw('<rect width="1120" height="612" fill="#0c0806"/>');
  // ---- the underside of the thatch, each slope: straw lying down the slope, battens across it, darker with distance
  for (const s of [-1, 1]) { const id = 'th' + C.id_(), q = [R3(s, 0, ZN), R3(s, 1, ZN), R3(s, 1, ZG), R3(s, 0, ZG)]; C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="400" cy="190" r="700"><stop offset="0" stop-color="#8a5a2a"/><stop offset="0.4" stop-color="#4c3219"/><stop offset="1" stop-color="#1c120a"/></radialGradient><clipPath id="${id}c"><path d="${Dp(q)}"/></clipPath>`);
    C.raw(`<path d="${Dp(q)}" fill="url(#${id})"/><g clip-path="url(#${id}c)">`);
    for (let i = 0; i < 520; i++) { const Z = 2.2 + r() * 8.6, k = r(), a = R3(s, k, Z), b = R3(s, Math.min(1, k + 0.05 + r() * 0.07), Z + (r() - 0.5) * 0.3), n = 5 / Z; C.raw(`<path d="M${a.map(f)}L${b.map(f)}" stroke="${['#c89a50', '#6a4826', '#1a1008', '#a87a3a'][i % 4]}" stroke-width="${f(0.8 + n)}" opacity="${f(0.28 + n * 0.22)}"/>`); }
    for (let k = 0.08; k < 1; k += 0.115) { const a = R3(s, k, ZN), b = R3(s, k, ZG); C.raw(`<path d="M${a.map(f)}L${b.map(f)}" stroke="#120b06" stroke-width="5"/><path d="M${a.map(f)}L${b.map(f)}" stroke="#7a5430" stroke-width="2" opacity="0.7"/>`); }
    C.raw('</g>'); }
  // ---- the hole burnt through the left slope: night sky in it, a charred lip, the straw round it glowing
  const HC = [-1, 0.52, 5.75], hole = []; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, j = 0.76 + r() * 0.46; hole.push(R3(-1, HC[1] + Math.cos(a) * 0.235 * j, HC[2] + Math.sin(a) * 0.86 * j)); }
  const hc = A.cen(hole); C.glow(hc[0], hc[1], 330, '#ff9a40', 0.9); A.halo(C, hc, 300, 0.75);
  { const big = hole.map(p => [hc[0] + (p[0] - hc[0]) * 1.26, hc[1] + (p[1] - hc[1]) * 1.26]), mid = hole.map(p => [hc[0] + (p[0] - hc[0]) * 1.1, hc[1] + (p[1] - hc[1]) * 1.1]);
    C.raw(`<path d="${K.smooth(big, true, 0.5)}" fill="#e07a22" opacity="0.7" filter="url(#soft)"/><path d="${K.smooth(mid, true, 0.3)}" fill="#ffb650"/><path d="${K.smooth(hole, true, 0.3)}" fill="#0b1420" stroke="#1a0c05" stroke-width="7"/>`);
    for (let i = 0; i < 9; i++) { const p = [hc[0] + (r() - 0.5) * 70, hc[1] + (r() - 0.5) * 50]; C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.8 + r() * 1.1)}" fill="#c8d8ec" opacity="0.8"/>`); }
    // loose straws hanging into the hole, burning at their ends
    for (let i = 0; i < 44; i++) { const p = hole[Math.floor(r() * 26)], L = 14 + r() * 30, a = Math.PI / 2 + (r() - 0.5) * 1.3, e = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L]; C.raw(`<path d="M${p.map(f)}Q${f((p[0] + e[0]) / 2 + 3)},${f((p[1] + e[1]) / 2 - 3)} ${e.map(f)}" stroke="${r() < 0.5 ? '#ffc060' : '#2a160a'}" stroke-width="2" fill="none"/>`); } }
  // ---- walls (boards), the gable, its open door, the night outside it, him in it
  for (const s of [-1, 1]) { const q = [PR(s * W, EV, ZN), PR(s * W, 0, ZN), PR(s * W, 0, ZG), PR(s * W, EV, ZG)]; C.raw(`<path d="${Dp(q)}" fill="${s < 0 ? '#20160e' : '#2c1e13'}"/>`); for (let Z = 2; Z < ZG; Z += 0.42) C.raw(`<path d="${Dp([PR(s * W, EV, Z), PR(s * W, 0, Z)], false)}" stroke="#0a0603" stroke-width="${f(8 / Z)}" opacity="0.8"/>`); }
  { const q = [PR(-W, 0, ZG), PR(-W, EV, ZG), PR(0, RG, ZG), PR(W, EV, ZG), PR(W, 0, ZG)]; C.raw(`<path d="${Dp(q)}" fill="#1e150d"/>`); for (let x = -3.7; x < 4; x += 0.45) C.raw(`<path d="${Dp([PR(x, 0, ZG), PR(x, RG - (RG - EV) * Math.abs(x) / W, ZG)], false)}" stroke="#080503" stroke-width="1.4" opacity="0.8"/>`);
    const fl = [PR(-W, 0, ZN), PR(-W, 0, ZG), PR(W, 0, ZG), PR(W, 0, ZN)], id = 'fl' + C.id_(); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="500" cy="560" r="560"><stop offset="0" stop-color="#6a4222"/><stop offset="1" stop-color="#160e08"/></radialGradient>`); C.raw(`<path d="${Dp(fl)}" fill="url(#${id})"/>`);
    const d = [PR(-1, 0, ZG), PR(-1, 2.5, ZG), PR(1, 2.5, ZG), PR(1, 0, ZG)], dg = 'dg' + C.id_(); C.def(`<linearGradient id="${dg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a5068"/><stop offset="1" stop-color="#8aa4b8"/></linearGradient>`); C.raw(`<path d="${Dp(d)}" fill="url(#${dg})" stroke="#0a0603" stroke-width="7"/><path d="${Dp(d)}" fill="none" stroke="#6a4a2c" stroke-width="3"/>`); A.halo(C, [560, 450], 130, 0.35, '#9ab8d0'); }
  { const Z = 10.4, p = PR(0.05, 0, Z), sc = FL * 1.95 / Z / 695; A.hero(C, {}, { at: [p[0] - 2, p[1] - 304 * sc], scale: sc, bow: 'loosed', mirror: true, skip: [A.RUN.pavise, A.RUN.guige] }).put(); }
  // ---- the timber
  const wp = (near) => ({ base: near ? '#5e4228' : '#463220', dark: '#170d06', lite: near ? '#a87642' : '#7a5834', edge: near ? '#e0a460' : '#a87a48' }), bar = (a, b, w, near, sd) => A.fbar(C, [a, [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3], [(a[0] + b[0] * 2) / 3, (a[1] + b[1] * 2) / 3], b], w, { pal: wp(near), t: w * 0.32, down: [0, 1], grain: 8, dents: 2, seed: sd });
  for (const s of [-1, 1]) for (const k of [0.34, 0.72]) { const a = R3(s, k, ZG), b = R3(s, k, 2.2), c = R3(s, k, 5); if (s < 0 && k === 0.34) { const m0 = R3(s, k, 6.7), m1 = R3(s, k, 4.85); A.fbar(C, [a, m0], [5, 9], { pal: wp(0), t: 3, down: [0, 1] }); A.fbar(C, [m1, b], [13, 28], { pal: wp(1), t: 6, down: [0, 1], grain: 4 }); } else if (s > 0) A.fbar(C, [a, c, b], [5, 12, 28], { pal: wp(1), t: 5, down: [0, 1], grain: 5, seed: k * 10 }); else A.fbar(C, [a, c, b], [5, 12, 28], { pal: wp(1), t: 5, down: [0, 1], grain: 5, seed: 4 }); }
  let boltAt = null; const zs = [8.8, 6.8, 4.8];
  zs.forEach((Z, i) => { const w = FL * 0.24 / Z; for (const s of [-1, 1]) bar(R3(s, 1.02, Z), R3(s, 0, Z), w, i > 0, 3 + i + s); bar(PR(0, EV, Z), PR(0, RG, Z), w * 0.9, i > 0, 8 + i); bar(PR(-W, EV, Z), PR(W, EV, Z), w * 1.12, i > 0, 12 + i);
    for (const s of [-1, 1]) { const a = PR(s * 0.12, EV + 0.35, Z), b = R3(s, 0.45, Z); bar(a, b, w * 0.6, i > 0, 20 + i); }
    const pg = PR(0, EV, Z); A.rivet(C, [pg[0] - w * 0.2, pg[1]], w * 0.09, '#6a5840'); A.rivet(C, [pg[0] + w * 0.2, pg[1]], w * 0.09, '#6a5840');
    if (i === 1) boltAt = R3(-1, 0.3, Z); });
  // ---- the bolt, stuck in the rafter at the hole's lip, its tail toward the door it came from, its tow still burning
  { const u = [-0.42, -0.9], tp = [boltAt[0] - 3, boltAt[1] - 6]; A.halo(C, boltAt, 90, 0.9, '#ffb050'); A.bolt(C, tp, u, 122, { w: 11, keep: [18, 122], halo: 1 }); const g0 = [tp[0] - u[0] * 32, tp[1] - u[1] * 32]; A.flames(C, [-10, -4, 3, 9].map((dx, i) => ({ b: [g0[0] + dx, g0[1] + 8], a: -92 + dx * 2, L: 52 + r() * 34, w: 19, s: 7, ph: i * 2 })), {}); }
  // the rim alight all round: flames climbing the slope from the lower lip, licking up out of the upper
  { const rim = []; for (let i = 0; i < 92; i++) { const j = Math.floor(r() * 26), p = hole[j], q = hole[(j + 1) % 26], t = r(), out = 1 + r() * 0.16, big = 0.45 + 0.55 * Math.abs(Math.sin(j * 0.83 + 1)); rim.push({ b: [hc[0] + (p[0] + (q[0] - p[0]) * t - hc[0]) * out, hc[1] + (p[1] + (q[1] - p[1]) * t - hc[1]) * out + 9], a: -90 + (p[0] - hc[0]) * 0.2 + (r() - 0.5) * 34, L: (26 + r() * 84) * big, w: (18 + r() * 18) * (0.6 + 0.5 * big), s: 12, ph: r() * 6 }); }
    A.flames(C, rim, { core: 0.7, glow: 0.3 }); }
  // ---- a bundle of thatch falling, on fire: straws bound once, splayed at both ends, shedding; flames stream up off it
  const bundle = (c, a, L, w, sd, fire = 1) => { const q = A.rng11(sd), u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], n = [-u[1], u[0]], Q = (t, o) => [c[0] + u[0] * t + n[0] * o, c[1] + u[1] * t + n[1] * o], k = L / 200;
    A.halo(C, c, L * 0.85, 0.75);
    A.flames(C, Array.from({ length: Math.round(9 * fire) }, (_, i) => { const t = (i / (9 * fire - 1) - 0.5) * L * 0.9, p = Q(t, 0); return { b: [p[0], p[1] + 6], a: -90 + (q() - 0.5) * 26, L: L * (0.42 + q() * 0.5), w: L * 0.15, s: 12 * k, ph: q() * 6 }; }), { core: 0.9 });
    const ST = []; for (let i = 0; i < 74; i++) { const o = (q() + q() - 1) * w * 0.5, e0 = -L * (0.36 + q() * 0.2), e1 = L * (0.36 + q() * 0.2), f0 = 2 + q() * 1.3, f1 = 2 + q() * 1.5; ST.push([Q(e0, o * f0 + (q() - 0.5) * 10 * k), Q(-L * 0.05, o * 0.75), Q(L * 0.08, o * 0.75), Q(e1, o * f1 + (q() - 0.5) * 12 * k), q()]); }
    for (const [p0, p1, p2, p3] of ST) C.raw(`<path d="M${p0.map(f)}Q${p1.map(f)} ${lp(p1, p2).map(f)}Q${p2.map(f)} ${p3.map(f)}" stroke="#1c1006" stroke-width="${f(4.6 * Math.max(0.7, k))}" fill="none" stroke-linecap="round"/>`);
    for (const [p0, p1, p2, p3, v] of ST) { const col = ['#d8ac58', '#b4823a', '#f0cc7c', '#8a5e2a'][Math.floor(v * 4)]; C.raw(`<path d="M${p0.map(f)}Q${p1.map(f)} ${lp(p1, p2).map(f)}Q${p2.map(f)} ${p3.map(f)}" stroke="${col}" stroke-width="${f(2.5 * Math.max(0.7, k))}" fill="none" stroke-linecap="round"/>`);
      if (v > 0.45) for (const [p, m] of [[p0, p1], [p3, p2]]) { const e = [p[0] + (m[0] - p[0]) * 0.28, p[1] + (m[1] - p[1]) * 0.28]; C.raw(`<path d="M${p.map(f)}L${e.map(f)}" stroke="${v > 0.7 ? '#ffe29a' : '#ff8a2c'}" stroke-width="${f(2.8 * Math.max(0.7, k))}" stroke-linecap="round"/>`); } }
    for (const t of [-0.02, 0.05]) S.rope(C, [Q(L * t, -w * 0.46), Q(L * t + 4 * k, 0), Q(L * t, w * 0.46)], 7 * Math.max(0.6, k));
    for (let i = 0; i < 12; i++) { const p = Q((q() - 0.5) * L * 1.4, (q() - 0.5) * w * 3), an = q() * 180, l = (12 + q() * 20) * k; p[1] -= q() * 40 * k; C.raw(`<path d="M${p.map(f)}l${f(Math.cos(an) * l)},${f(Math.sin(an) * l)}" stroke="${q() < 0.6 ? '#ffa03a' : '#e0b460'}" stroke-width="${f(2.2 * Math.max(0.6, k))}" stroke-linecap="round"/>`); }
    A.flames(C, Array.from({ length: 5 }, (_, i) => { const p = Q((q() - 0.5) * L * 0.8, w * 0.1); return { b: p, a: -90 + (q() - 0.5) * 30, L: L * (0.16 + q() * 0.2), w: L * 0.08, s: 6 * k, ph: q() * 6 }; }), { core: 1, glow: 0.2 }); };
  const lp = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // ---- the rest of it coming down loose, each piece its own shape
  const straw = (a, b, w, col, dark = 1) => { const m = [(a[0] + b[0]) / 2 + (r() - 0.5) * 6, (a[1] + b[1]) / 2 + (r() - 0.5) * 6]; C.raw((dark ? `<path d="M${a.map(f)}Q${m.map(f)} ${b.map(f)}" stroke="#180d05" stroke-width="${f(w + 2)}" fill="none" stroke-linecap="round"/>` : '') + `<path d="M${a.map(f)}Q${m.map(f)} ${b.map(f)}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/>`); };
  // a slab of the roof still matted together: courses of straw lying one way on two broken battens, torn off short at one
  // side, combed out at the other, burning through from below
  const slab = (c, a, L, W2) => { const u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], n = [-u[1], u[0]], Q = (t, o) => [c[0] + u[0] * t + n[0] * o, c[1] + u[1] * t + n[1] * o];
    A.halo(C, c, L, 0.7); A.flames(C, Array.from({ length: 13 }, (_, i) => ({ b: Q((i / 12 - 0.5) * L * 0.95, -W2 * 0.2), a: -90 + (r() - 0.5) * 30, L: 34 + r() * 78, w: 20 + r() * 20, s: 11, ph: r() * 6 })), { core: 0.8 });
    const ed = []; for (let i = 0; i <= 9; i++) ed.push(Q((i / 9 - 0.5) * L, -W2 * (0.42 + r() * 0.16))); for (let i = 9; i >= 0; i--) ed.push(Q((i / 9 - 0.5) * L * 0.94, W2 * (0.34 + r() * 0.26))); C.raw(`<path d="${K.smooth(ed, true, 0.4)}" fill="#3a220e" stroke="#120904" stroke-width="3"/>`);
    for (const o of [-0.18, 0.2]) A.fbar(C, [Q(-L * 0.62, W2 * o + 3), Q(0, W2 * o), Q(L * 0.56, W2 * o - 2)], 7, { pal: wp(0), t: 2 });
    for (let i = 0; i < 95; i++) { const t = (r() - 0.5) * L * 0.98, o = (r() - 0.62) * W2 * 0.7, l = W2 * (0.34 + r() * 0.42), sk = (r() - 0.5) * 12; straw(Q(t, o), Q(t + sk, o + l), 2.3, ['#c89a48', '#a87634', '#e0b868', '#6e4a20'][i % 4]); if (r() < 0.4) straw(Q(t + sk * 0.7, o + l * 0.72), Q(t + sk, o + l), 2.6, r() < 0.5 ? '#ffd88a' : '#ff8a2c', 0); }
    A.flames(C, Array.from({ length: 6 }, () => ({ b: Q((r() - 0.5) * L * 0.8, W2 * (0.1 + r() * 0.35)), a: -90 + (r() - 0.5) * 40, L: 16 + r() * 34, w: 10 + r() * 10, s: 6, ph: r() * 6 })), { glow: 0.3 }); };
  // a scatter: straws that have let go, tumbling every way, most alight at one end
  const scatter = (c, w, h, m) => { for (let i = 0; i < m; i++) { const p = [c[0] + (r() + r() - 1) * w, c[1] + (r() + r() - 1) * h], a = r() * Math.PI, l = 13 + r() * 24, e = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]; straw(p, e, 2.4, ['#d0a250', '#a87634', '#ecc87c'][i % 3]); if (r() < 0.65) { straw(A.lerp2(p, e, 0.6), e, 2.6, '#ffb04a', 0); A.halo(C, e, 15, 0.7); } if (r() < 0.2) A.flames(C, [{ b: e, a: -90 + (r() - 0.5) * 30, L: 16 + r() * 16, w: 9, s: 4, ph: i }], { glow: 0.3 }); } };
  // a tangled clump, half burnt out, dragging smoke behind it
  const clump = (c, R) => { A.smokeMass(C, [0, 1, 2, 3, 4, 5].map(i => [c[0] + 6 + i * 5 + Math.sin(i * 1.3) * 8, c[1] - 14 - i * 24, R * (0.55 + i * 0.13), 0.7 - i * 0.1]), { fire: c, reach: 120, op: 0.62 }); A.halo(C, c, R * 2.4, 0.7);
    for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = R * Math.sqrt(r()) * 0.8, p = [c[0] + Math.cos(a) * d * 1.1, c[1] + Math.sin(a) * d * 0.75], b = 0.5 + (r() - 0.5) * 2.2, l = R * (0.5 + r() * 0.75); straw([p[0] - Math.cos(b) * l * 0.5, p[1] - Math.sin(b) * l * 0.5], [p[0] + Math.cos(b) * l * 0.5, p[1] + Math.sin(b) * l * 0.5], 2.3, d < R * 0.45 ? ['#2a180c', '#5a3616', '#ff8a2c'][i % 3] : ['#b88a40', '#7a5224', '#dcb060'][i % 3]); } for (let i = 0; i < 4; i++) S.ember(C, [c[0] + (r() - 0.5) * R, c[1] + (r() - 0.5) * R * 0.6], 3 + r() * 3); };
  // ---- the three foes under it: ducking under a forearm; lurching back, a hand thrown out at it; running bent double
  Object.assign(hy.FOE_POSES, { pv_lurch: { lean: -26, head: -16 }, pv_crouch: { lean: 26, head: 30, squash: 0.74 }, pv_run: { lean: 34, head: 34, squash: 0.92 } });
  const foe = (ps, X, Z, flip, m = 1.95) => { const p = PR(X, 0, Z); C.raw(`<ellipse cx="${f(p[0])}" cy="${f(Math.min(606, p[1]))}" rx="${f(300 / Z)}" ry="${f(40 / Z)}" fill="#000" opacity="0.6" filter="url(#soft)"/>`); return A.darkFoe(C, ps, { at: p, h: FL * m / Z, flip }, { rim: '#ffac58', op: 0.8 }); }, RO = { rim: '#ffac58', op: 0.8 };
  clump([676, 236], 34); scatter([806, 268], 110, 84, 24);
  { const F = foe('pv_lurch', 0.95, 4.1, false), k = F.s; A.sleeve(C, [F.shoulder[0] + 40 * k, F.shoulder[1] + 34 * k], [F.shoulder[0] - 64 * k, F.shoulder[1] + 60 * k], [F.shoulder[0] - 132 * k, F.shoulder[1] - 34 * k], k * 1.05, Object.assign({ hand: 'open', drop: 30 }, RO)); }
  { const F = foe('pv_run', 2.0, 3.6, true), k = F.s; A.sleeve(C, [F.shoulder[0] - 126 * k, F.shoulder[1] + 36 * k], [F.shoulder[0] - 112 * k, F.shoulder[1] - 104 * k], [F.head[0] - 14 * k, F.head[1] - 92 * k], k * 1.05, Object.assign({ drop: 0 }, RO)); }
  { const F = foe('pv_crouch', -1.75, 3.5, false, 2.05), k = F.s; A.sleeve(C, [F.shoulder[0] + 130 * k, F.shoulder[1] + 46 * k], [F.shoulder[0] + 112 * k, F.shoulder[1] - 104 * k], [F.head[0] - 8 * k, F.head[1] - 78 * k], k * 1.05, Object.assign({ drop: 0, flip: true }, RO)); }
  bundle([412, 322], 24, 214, 54, 9); slab([212, 236], -34, 128, 62); scatter([250, 350], 90, 60, 12);
  for (let i = 0; i < 44; i++) { const t = r(), p = [hc[0] + (r() + r() - 1) * (120 + 330 * t), hc[1] + 20 + t * 380]; A.fleck(C, p, 1.1 + r() * r() * 3.6, [(r() - 0.5) * 0.7, 1], 3 + r() * 2); }
  return C.svg();
};
