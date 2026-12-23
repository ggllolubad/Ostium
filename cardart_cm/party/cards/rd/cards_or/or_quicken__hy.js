'use strict';
// Quicken (OA, 2026-12-22). A long stone bridge over fog, before sunrise. She blows a handful of gold sand off her palm -> it streams after the Duelist and through his legs -> he runs on down the bridge, and every footprint behind him burns bright.
// Anchor: the row of burning prints. Layers: sky, peaks, fog, the bridge's far bend -> parapet -> deck -> prints -> Duelist, sand -> her -> sand off her palm.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), U = require('../parts_du2'), Q = require('../parts_or4'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T;
module.exports = () => {
  const C = hy.card('or_quicken', { land: [560, 470] }), r = rng(6), gold = '#ffd070';
  A2.sky(C, 400, '#2c4058', '#c8b8b0'); PV.halo(C, [560, 300], 460, 0.7, '#ffe0b0');
  // peaks standing out of the fog, far to near
  for (const [q, c] of [[[[-20, 260], [60, 200], [120, 226], [200, 150], [262, 206], [330, 176], [420, 250], [520, 270], [640, 262], [720, 210], [790, 236], [880, 160], [960, 214], [1040, 176], [1140, 240]], '#8c98a4'], [[[-20, 320], [50, 268], [130, 306], [250, 286], [340, 330], [480, 336], [600, 330], [760, 318], [900, 300], [1020, 270], [1140, 310]], '#66788a']]) path(C, `${PL(q).replace(/Z$/, '')}L1140,460L-20,460Z`, c, `stroke="#3c4c5c" stroke-width="2.4" stroke-linejoin="round"`);
  const fog = (y, n, o, c = '#e4e0dc') => { for (let i = 0; i < n; i++) C.raw(`<ellipse cx="${f(r() * 1160 - 20)}" cy="${f(y + (r() - 0.5) * 40)}" rx="${f(120 + r() * 160)}" ry="${f(12 + r() * 16)}" fill="${c}" opacity="${o}" ${SOFT}/>`); };
  fog(250, 5, 0.35); fog(330, 9, 0.5);
  // the bridge's far bend: it swings round and goes on, pier after pier, into the fog
  { const N = 11, T = i => { const t = i / N; return [1150 - 800 * Math.pow(t, 0.8), 322 - 74 * Math.pow(t, 0.7)]; }, H = i => 1 - 0.8 * Math.pow(i / N, 0.7); for (let i = N - 1; i >= 0; i--) { const a = T(i), b = T(i + 1), ka = H(i), kb = H(i + 1), dp = 170, th = 34, x0 = a[0], x1 = b[0], c2 = mix('#5c6470', '#b4b8bc', i / N), ms = L2(a, b, 0.5), kk = (ka + kb) / 2, pw = 0.17;
      const d = `M${f(x0)},${f(a[1])}L${f(x1)},${f(b[1])}L${f(x1)},${f(b[1] + dp * kb)}L${f(x1 + (x0 - x1) * pw)},${f(b[1] + dp * kb)}L${f(x1 + (x0 - x1) * pw)},${f(b[1] + (th + 44) * kb)}Q${f(ms[0])},${f(ms[1] + (th - 26) * kk)} ${f(x0 - (x0 - x1) * pw)},${f(a[1] + (th + 44) * ka)}L${f(x0 - (x0 - x1) * pw)},${f(a[1] + dp * ka)}L${f(x0)},${f(a[1] + dp * ka)}Z`;
      path(C, d, c2, `stroke="${mix('#1c1c24', '#8c94a0', i / N)}" stroke-width="${f(3.4 * kk + 0.6)}" stroke-linejoin="round"`); line(C, [[x0, a[1] - 9 * ka], [x1, b[1] - 9 * kb]], 11 * kk, mix('#7c8490', '#c4c8cc', i / N)); line(C, [[x0, a[1] - 15 * ka], [x1, b[1] - 15 * kb]], 2, '#f8e8c8', 0.7); line(C, [[x0, a[1] - 3 * ka], [x1, b[1] - 3 * kb]], 1.8, '#2c3038', 0.6); } }
  for (const [x, y] of [[370, 262], [430, 276], [340, 250], [480, 296], [530, 318], [470, 320], [590, 340]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="90" ry="22" fill="#dcd4cc" opacity="0.75" ${SOFT}/>`);
  fog(372, 14, 0.62); fog(400, 10, 0.7, '#f0ece4');
  // the near parapet: coping stones on a solid wall
  const py = 372, fy = 436; path(C, `M-10,${py}H1130V${fy + 4}H-10Z`, lg(C, [[0, '#a09890'], [1, '#5c5a60']], 0, py, 0, fy)); for (let j = 0; j < 2; j++) for (let i = 0; i < 13; i++) { const x = -40 + i * 98 + j * 49; C.raw(`<path d="M${x},${py + 6 + j * 30}h98v30" fill="none" stroke="#2c2a32" stroke-width="2.6" opacity="0.7"/><rect x="${x + 2}" y="${py + 8 + j * 30}" width="94" height="27" fill="${r() < 0.5 ? '#ffe8c8' : '#1c1a24'}" opacity="${f(0.05 + r() * 0.12)}"/>`); }
  for (let i = 0; i < 9; i++) { const x = -30 + i * 140; body(C, PL([[x, py - 14], [x + 137, py - 14], [x + 139, py + 6], [x - 2, py + 6]]), { col: '#a8a098', dark: '#3c3a42', lite: '#fff0d0', w: 3.6, r: 5 }); }
  // the deck, worn setts running with the bridge
  path(C, `M-10,${fy}H1130V640H-10Z`, lg(C, [[0, '#4c4a52'], [0.3, '#7c7678'], [1, '#948a84']], 0, fy, 0, 612)); { const rows = [fy, fy + 14, fy + 34, fy + 62, fy + 100, fy + 150, fy + 210]; for (let j = 0; j < 6; j++) { const y0 = rows[j], y1 = rows[j + 1], w = 38 + j * 20; line(C, [[-10, y0], [1130, y0]], 2.4, '#2c2a32', 0.7); for (let x = -30 + (j % 2) * w * 0.5 + r() * 10; x < 1130; x += w * (0.85 + r() * 0.3)) { const s = (x - 560) * 0.045 * (1 + j * 0.3); line(C, [[x, y0], [x + s, y1]], 2.4, '#2c2a32', 0.65); C.raw(`<path d="M${f(x + 2)},${y0 + 2}h${f(w * 0.8)}v${y1 - y0 - 4}h${f(-w * 0.8)}Z" fill="${r() < 0.5 ? '#fff0d8' : '#14121c'}" opacity="${f(0.03 + r() * 0.1)}"/>`); } } }
  path(C, `M-10,${fy - 8}H1130V${fy + 12}H-10Z`, '#0c0c14', `opacity="0.55" ${SOFT}`);
  // his footprints, left, right, left, each one alight
  const pr = [[690, 536], [612, 570], [520, 534], [440, 568], [350, 532]];
  for (const [i, [x, y]] of pr.entries()) { const k = 1.5 - i * 0.02, z = (a, b) => [x + a * k, y + b * k]; PV.halo(C, [x, y], 120, 0.9, '#ffb030'); const sole = S([z(-8, -7), z(6, -8), z(20, -10), z(33, -7), z(40, 0), z(33, 6), z(18, 6), z(6, 4), z(-8, 5)]), heel = S([z(-33, -5), z(-24, -7), z(-14, -6), z(-13, 0), z(-15, 5), z(-25, 6), z(-34, 3)]); for (const d of [sole, heel]) C.raw(`<path d="${d}" fill="#ff9c20" stroke="#ff9c20" stroke-width="16" opacity="0.6" ${SOFT}/><path d="${d}" fill="${rg(C, [[0, '#fffbe0'], [0.6, '#ffe070'], [1, '#ff9a20']], [x + 4, y], 64)}" stroke="#a84c08" stroke-width="2.6"/>`); }
  for (const [i, [x, y]] of pr.entries()) PV.flames(C, [{ b: [x - 36, y + 2], a: -96, L: 38, w: 24, s: 5, ph: i }, { b: [x + 2, y - 2], a: -98, L: 54, w: 30, s: 6, ph: i + 2 }, { b: [x + 34, y + 1], a: -96, L: 40, w: 24, s: 5, ph: i + 4 }], { glow: 0.15 });
  // the Duelist at a run
  C.raw(`<ellipse cx="846" cy="566" rx="120" ry="10" fill="#14121c" opacity="0.6" ${SOFT}/>`);
  Q.goldDust(C, [[560, 380], [680, 360], [770, 430], [860, 470], [960, 420], [1040, 330]], [22, 34, 40, 38, 26, 8], 420, { seed: 3 });
  const dg = [918, 268], D = U.fit(C, 'duelist', { torso: 16, head: -8 }, { at: [812, 338], scale: 0.86, hide: ['dagger', 'rapier'] }, { n: dg, f: [742, 300], feet: { n: [922, 508], f: [706, 470] }, heel: { n: -16, f: 52 } });
  K.lit(C, () => D.draw(), { dx: 5, dy: -4, rim: gold, solid: 1 }); U.rapier(C, dg, -24, 180, { k: 0.95 }); K.lit(C, () => D.top(['hand_n']), { dx: 2, dy: -2, rim: gold });
  Q.goldDust(C, [[600, 470], [720, 500], [800, 450], [868, 380], [930, 400], [1010, 470]], [10, 20, 24, 20, 14, 4], 240, { seed: 8, op: 0.95 });
  // her
  C.raw(`<ellipse cx="186" cy="600" rx="140" ry="10" fill="#14121c" opacity="0.6" ${SOFT}/>`);
  const W = [284, 212], o = { at: [150, 346], scale: 0.92, torso: 8, head: 2, lit: { dx: -5, dy: 3, rim: '#ffdc98' } };
  let hol; const heap = q => { hol = q(150, 14); const c = q(108, 8), z = (a, b) => [c[0] + a, c[1] + b]; body(C, S([z(-17, 4), z(-10, -6), z(0, -12), z(9, -10), z(18, -2), z(22, 4), z(10, 8), z(-10, 8)], 0.7), { col: '#e8b048', dark: '#7a4a10', lite: '#fff8d0', w: 1.6, r: 4 }); const r2 = rng(4); for (let i = 0; i < 90; i++) { const t = r2() * 2 - 1, p = z(2 + t * 24, 7 - r2() * 17 * (1 - t * t)); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.8 + r2())}" fill="${['#fff6d0', '#ffd868', '#b87820'][i % 3]}"/>`); } };
  const R = Q.seer(C, o, { n: { to: W, hand: 'none', draw: z => Q.palmUp(C, z.W, -10, 0.42, { fn: heap, sq: 0.72 }) }, f: { to: [292, 330], hand: 'fist', a: 34, dir: [-0.2, 1] } });
  // the pouch it came from hangs open in her other fist
  R.draw({ back: () => { const g = [292, 330]; body(C, S([[g[0] - 14, g[1] - 14], [g[0] + 14, g[1] - 16], [g[0] + 12, g[1] + 10], [g[0] + 26, g[1] + 40], [g[0] + 20, g[1] + 66], [g[0] - 4, g[1] + 74], [g[0] - 26, g[1] + 62], [g[0] - 28, g[1] + 38], [g[0] - 12, g[1] + 10]]), { col: '#7a4a34', dark: '#241008', lite: '#ffdca0', w: 4.4, r: 8, inside: () => { for (const x of [-10, 2, 12]) line(C, [[g[0] + x * 0.5, g[1] + 12], [g[0] + x * 1.4, g[1] + 40]], 2.6, '#2c140a', 0.7); } }); } });
  // her breath takes it: off the palm in a rope of grains, down the bridge after him
  Q.goldDust(C, [[hol[0] - 6, hol[1] - 6], [390, 184], [470, 214], [560, 292], [650, 380], [740, 420]], [7, 15, 24, 34, 40, 34], 1500, { seed: 11, size: 1.15 });
  Q.goldDust(C, [[hol[0], hol[1] - 10], [420, 160], [530, 176], [640, 250], [720, 330]], [3, 9, 14, 18, 12], 260, { seed: 12, op: 0.9 });
  for (const [a, b, c2] of [[[262, 176], [290, 178], [318, 186]], [[264, 186], [292, 192], [316, 200]]]) line(C, [a, b, c2], 2, '#fff4e0', 0.5);
  return C.svg();
};
