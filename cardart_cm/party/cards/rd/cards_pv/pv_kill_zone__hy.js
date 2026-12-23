'use strict';
// Kill Zone (repair 2026-12-21). He has measured a strip of moor for killing: a lane limed white on the turf, its corners staked and tied
// with red rag, range lines ruled across it and numbered -> it has already done its work once: a foe lies in it, spent bolts
// stand in the ground -> the next has set one foot over the chalk, and the bolt is in it; he does not watch, he is already reaching the lever down to the string for the one after.
// 3D: seen from a little above. Everything on the ground is laid out in ground coordinates (gx across, gz away) and projected.
// Layers: dusk, moor -> lime -> far stakes -> fallen foe, spent bolts -> foe, bolt -> near stakes -> him, bow3 nose-down, lever.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), G = require('../parts_pv4'), Z3 = require('../parts_pv3'), U = require('../parts_du2'), V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_kill_zone', { land: [800, 330] }), r = A.rng11(17), D = (q, z = true) => 'M' + q.map(p => p.map(f).join(',')).join('L') + (z ? 'Z' : '');
  const fy = 262, vy = 60, VX = 560, GP = (gx, gz) => { const k = 1 / (1 + gz), y = vy + (640 - vy) * k; return [VX + gx * k, y]; };   // gz 0 = the frame's foot, 1.87 = the wall
  // an open moor at dusk, the last light low at the left
  A.nightSky(C, { moon: null, hor: fy + 10, top: '#23262e', low: '#a8835c', stars: 10, clouds: 12, seed: 44, roofs: [[[-10, fy + 10], [-10, 226], [120, 206], [300, 232], [470, 214], [640, 236], [820, 198], [980, 222], [1130, 204], [1130, fy + 10]]], tone: ['#33302e'] }); A.halo(C, [250, 250], 460, 0.55, '#f0b070');
  for (const [x, h] of [[700, 58], [716, 50], [1010, 74]]) C.raw(`<path d="M${x},${fy}q-4,${-h * 0.5} 2,${-h}M${x},${fy - h * 0.55}l${h * 0.3},${-h * 0.3}M${x},${fy - h * 0.4}l${-h * 0.26},${-h * 0.32}M${x + 1},${fy - h * 0.8}l${h * 0.16},${-h * 0.16}" stroke="#1c1a1a" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  A.turf(C, { gy: fy, L: [420, 300], lit: '#d0b078', mid: '#5c5240', dark: '#1a1712', tufts: 150, seed: 8 });
  // ---- the chalk: a border ruled twice over by hand, range lines, tallies
  const X0 = -120, X1 = 440, Z0 = 0.11, Z1 = 1.42, chalk = (a, b, w, op = 0.9, seed = 1) => { const q = A.rng11(seed), n = 36, U = [], V = []; for (let i = 0; i <= n; i++) { const t = i / n, p0 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], along = Math.abs(b[1] - a[1]) > 0.2, h = w * (0.8 + q() * 0.5), e = (q() - 0.5) * 3; U.push(along ? GP(p0[0] - h + e, p0[1]) : GP(p0[0], p0[1] + h * 0.0024)); V.unshift(along ? GP(p0[0] + h + e, p0[1]) : GP(p0[0], p0[1] - h * 0.0024)); } C.raw(`<path d="${D([...U, ...V])}" fill="#f2ead6" opacity="${op}"/>`); for (let i = 0; i < 60; i++) { const t = q(), k = i % 2 ? U : V, p = k[Math.floor(t * n)]; C.raw(`<circle cx="${f(p[0] + (q() - 0.5) * 9)}" cy="${f(p[1] + (q() - 0.5) * 4)}" r="${f(0.7 + q() * 1.6)}" fill="#f2ead6" opacity="0.6"/>`); } };
  { const q = [GP(X0, Z0), GP(X1, Z0), GP(X1, Z1), GP(X0, Z1)]; C.raw(`<path d="${D(q)}" fill="#f0d8a8" opacity="0.10"/>`); let h = ''; for (let i = 1; i < 16; i++) { const t = i / 16, a = GP(X0 + (X1 - X0) * t, Z0), b = GP(X0 + (X1 - X0) * Math.max(0, t - 0.34), Z1 * Math.min(1, t / 0.34)); h += `M${a.map(f)}L${b.map(f)}`; } }
  chalk([X0, Z0], [X0, Z1], 13, 0.92, 3); chalk([X1, Z0], [X1, Z1], 11, 0.95, 5); chalk([X0, Z1], [X1, Z1], 13, 0.85, 7); chalk([X0, Z0], [X1, Z0], 8, 0.92, 9);
  for (const [z, n] of [[0.36, 1], [0.78, 2]]) { chalk([X0, z], [X1, z], 5, 0.5, 11 + n); for (let i = 0; i < n; i++) { const a = GP(X0 + 34 + i * 26, z + 0.05), b = GP(X0 + 40 + i * 26, z + 0.17); C.raw(`<path d="M${a.map(f)}L${b.map(f)}" stroke="#f2ead6" stroke-width="6" stroke-linecap="round" opacity="0.85"/>`); } }
  // ---- stakes with rag
  const stake = (p, k, sd, dir = 1) => { C.raw(`<ellipse cx="${f(p[0] + 10 * k)}" cy="${f(p[1] + 2)}" rx="${f(24 * k)}" ry="${f(6 * k)}" fill="#000" opacity="0.55" filter="url(#soft)"/>`); A.fbar(C, [[p[0], p[1]], [p[0] - 5 * k * dir, p[1] - 118 * k]], 17 * k, { pal: A.PAL.wood, t: 4 * k, grain: 3, seed: sd, ink: 3 * k + 0.6 }); const t = [p[0] - 4.4 * k * dir, p[1] - 100 * k], q = [[0, -9], [22, -13], [46, -4], [76, -10], [70, 4], [82, 14], [54, 15], [30, 8], [14, 12], [0, 10]].map(e => [t[0] + e[0] * k * dir, t[1] + e[1] * k]); C.cel(K.smooth(q, true, 0.7), '#b03020', { w: 3 * k + 0.4, tone: 0.3, hatch: 0, rough: false }); C.raw(`<path d="${K.smooth([[4, -2], [28, -4], [58, 4]].map(e => [t[0] + e[0] * k * dir, t[1] + e[1] * k]), false)}" stroke="#4a0e08" stroke-width="${f(3 * k)}" fill="none" opacity="0.7"/><path d="M${f(t[0] - 11 * k)},${f(t[1] - 5 * k)}h${f(22 * k)}M${f(t[0] - 11 * k)},${f(t[1] + 4 * k)}h${f(22 * k)}" stroke="#7a1c12" stroke-width="${f(6 * k)}" stroke-linecap="round"/>`); };
  stake(GP(X0, Z1), 0.56, 2); stake(GP(X1 - 200, Z1), 0.56, 4);
  // ---- the one already down, face to the flags, a bolt standing out of it; bolts that missed
  const spent = (p, L, a, w) => Q6.planted(C, p, a, { L, w, k: w / 8, lit: '#b89c64' });
  { const p = GP(36, 0.86), rim = '#d89a5c', r2 = A.rng11(4), Z = z => z.map(v => [p[0] + v[0], p[1] + v[1]]), line = (z, w, o) => { const e = K.smooth(Z(z), false); C.raw(`<path d="${e}" stroke="#000" stroke-width="${w}" fill="none" opacity="0.8"/><path d="${e}" stroke="${rim}" stroke-width="1.8" fill="none" opacity="${o}" transform="translate(-1,-4)"/>`); };
    // face down in the grass, seen from a little above: its cloak spread and sunk in the middle, nothing straight under it
    C.raw(`<ellipse cx="${f(p[0] + 14)}" cy="${f(p[1] - 2)}" rx="168" ry="40" fill="#0c0a07" opacity="0.85" filter="url(#soft)"/><path d="${K.smooth(Z([[-22, 18], [10, 30], [56, 28], [74, 18], [40, 10], [-10, 10]]), true, 0.8)}" fill="#4e0d09" opacity="0.92"/><path d="M${f(p[0] + 4)},${f(p[1] + 25)}q24,5 44,-1" stroke="#c0503c" stroke-width="2" fill="none" opacity="0.6"/>`);
    A.sleeve(C, Z([[64, -36]])[0], Z([[112, -50]])[0], Z([[150, -30]])[0], 0.42, { col: '#0d0908', rim, op: 0.7, hand: 'open', drop: 0 });
    C.raw(`<path d="${K.smooth(Z([[-122, 6], [-108, -20], [-66, -34], [-30, -46], [8, -50], [46, -48], [76, -36], [84, -14], [74, 6], [40, 14], [20, 22], [-18, 15], [-44, 23], [-78, 13], [-100, 18]]), true, 0.8)}" fill="#0d0908" stroke="${rim}" stroke-width="3" stroke-opacity="0.8"/>`);
    for (const z of [[[58, -40], [6, -28], [-62, -20], [-108, -6]], [[66, -22], [10, -10], [-50, -2], [-90, 10]], [[60, -4], [22, 6], [-10, 12]]]) line(z, 6, 0.45);
    // the hood, on its side, its opening turned down into the ground; the near arm folded under
    C.raw(`<path d="${K.smooth(Z([[70, -34], [90, -46], [120, -44], [146, -28], [142, -10], [122, 4], [94, 8], [72, -4]]), true, 0.85)}" fill="#0d0908" stroke="${rim}" stroke-width="3" stroke-opacity="0.8"/>`); line([[82, -36], [100, -22], [104, 2]], 5, 0.4); line([[104, -40], [120, -24], [120, 0]], 5, 0.35);
    Q6.stuck(C, Z([[2, -22]])[0], [0.42, 0.907], { L: 106, out: 82, w: 9, k: 0.6, runs: [[2, 26, 3], [-9, 16, 2.4]], vane: '#efe2bd', head: 'iron' });
    // grass standing in front of it all along
    G.soft(C, p[0] + 6, p[1] + 20, 128, 9, 0.8, '#0c0a07'); for (let i = 0; i < 30; i++) { const x = p[0] - 150 + r2() * 310, y = p[1] + 12 + r2() * r2() * 54, k = 0.7 + r2() * 0.7; let d = ''; for (let q = -2; q <= 2; q++) d += `M${f(x + q * 2)},${f(y)}q${f(q * 1.6)},-7 ${f(q * 3 + (r2() - 0.5) * 5)},${f((-9 - r2() * 11) * k)}`; C.raw(`<path d="${d}" stroke="${r2() < 0.62 ? '#17130d' : '#7c6a44'}" stroke-width="1.7" fill="none" stroke-linecap="round" opacity="0.75"/>`); } }
  spent(GP(-60, 1.2), 78, 1.05, 7); spent(GP(150, 0.5), 108, 1.2, 9);
  // ---- the foe: over the line with one foot, thrown up by the bolt
  const m0 = [410, 246], tg0 = [890, 300], ul = Math.hypot(tg0[0] - m0[0], tg0[1] - m0[1]), u = [(tg0[0] - m0[0]) / ul, (tg0[1] - m0[1]) / ul], P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  const F = { spine: [[868, 566], [850, 462], [868, 348], [918, 262], [908, 200]], k: 0.84, face: -1, head: 14, L: [640, 280], lit: '#ffc080', seed: 15, eyes: 'wide', glow: 0.15, col0: '#080605', wind: 0.14, far: { el: [812, 224], wr: [764, 150], hand: 'open', flip: true }, near: { el: [962, 410], wr: [894, 340], hand: 'fist' } }, M = A.cloakAt(C, F), t = A.crossings(M.outline, m0, u)[0], en = P1(t + 24), L = 168;
  A.streak(C, P1(150), P1(t - 80), 15, { lines: 4 }); A.cloak(C, F);
  Q6.stuck(C, P1(t + 24), u, { L, out: 104, w: 14, k: 1, runs: [[2, 74, 4.2], [-9, 32, 3]] });
  stake(GP(X1, Z0 + 0.02), 1.15, 6); stake(GP(X0, Z0 + 0.02), 1.15, 8);
  // ---- him, outside the lane: the bow stood nose-down before him in the far fist, the lever coming down to the string
  { const s2 = 0.78, at = [158, 366], X = G.bow(C, { butt: [292, 312], dir: [0.03, 1] }, { s: 0.78, cant: 56, draw: 0.35, span: 1.18, stirrup: 0 }), t2 = X.tread(0, 0.6), h = [372, 272]; for (const [x, w] of [[t2[0], 80], [92, 60]]) G.soft(C, x, 584, w, 9, 0.7);
    const F2 = U.fit(C, 'pursuivant', { torso: 20, head: 10 }, { at, scale: s2, rot: 0 }, { feet: { f: [t2[0] - 12, 566], n: [96, 566] } }); V.stirrupRing(C, X, 1.5, 'far');
    G.man(C, F2.pose, { at, scale: s2, lit: { dx: -5, dy: 4, rim: '#ffd09a' } }, { n: { to: U.L2(X.P(2.02, 74, 0), h, 0.8), hand: 'fist', grip: -80 }, f: { hand: 'cradle', stock: X.hold(0.35) },
      mid: H => { H.back('f'); H.card(() => { V.stirrupRing(C, X, 1.5, 'far', 1); V.stirrupRing(C, X, 1.5, 'near'); X.back(); Z3.goatsFoot(C, X, h, { s: 0.76, sa: X.sA, pin: 1.62 }); }); H.hand('f'); H.card(X.front); H.arm('n'); }, top: H => { H.fore('n'); H.back('n'); H.hand('n'); } }).put(); }
  return C.svg();
};
