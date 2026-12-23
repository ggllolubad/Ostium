'use strict';
// Accusing Shot (urgent batch 2026-12-22). A court of justice by day. From the gallery over the hall he has loosed a bolt with the writ on its shaft -> it has flown the length of the court and nailed the writ, seal and all,
// to the breast of the accused -> who is knocked back in the dock, both hands on the rail behind it. Anchor: the bolt in the breast. Layers: hall, gallery -> him -> flight -> dock's back rail -> foe -> writ -> bolt -> dock's front.
const K = require('../r2kit'), A = require('../parts_pv'), X = require('../parts_x1'), U = require('../parts_du2'), { hy, f, smooth, INK } = K, G = require('../parts_pv4'), Q6 = require('../parts_pv6');
module.exports = () => {
  const C = hy.card('pv_accusing_shot', { land: [780, 330] }), lit = '#ffe8c0', L = [520, 60], s = 0.5; A.hall(C, { L: [500, 180], win: [[176, 74], [470, 46], [700, 46], [940, 46]], posts: [585, 820, 1050] });
  const w = q => ({ pal: { base: '#6a4a30', dark: '#1a0f09', lite: '#a67c54', edge: '#ffe0b0' }, t: 9, grain: 8, seed: q });
  // the gallery: its floor beam on two posts, him behind its balusters
  A.halo(C, [190, 180], 200, 0.45, '#fff0c8'); C.raw(`<path d="${U.D([[-20, 370], [392, 370], [392, 480], [-20, 480]])}" fill="#0c0806" opacity="0.6"/>`); const o = { at: [170, 232], scale: s, lit: { dx: -4, dy: 3, rim: '#fff0c8' } }, T = [814, 404], Rb = G.bowman(C, { torso: 8, thigh_f: -10, thigh_n: 8 }, o, { deg: 22, cant: 44, span: 1.3 }), Xb = Rb.X, m = Xb.muzzle, l = Math.hypot(T[0] - m[0], T[1] - m[1]), u = [(T[0] - m[0]) / l, (T[1] - m[1]) / l], P1 = a => [m[0] + u[0] * a, m[1] + u[1] * a]; Rb.put();
  for (let i = 0; i < 10; i++) A.fbar(C, [[6 + i * 42, 318], [6 + i * 42, 364]], 9, w(i)); A.fbar(C, [[-20, 312], [400, 312]], 15, w(3)); A.fbar(C, [[-20, 370], [408, 370]], 30, w(5)); for (const x of [60, 372]) { A.fbar(C, [[x, 384], [x, 500]], 26, w(x)); A.fbar(C, [[x, 450], [x + (x < 100 ? 66 : -66), 388]], 14, w(x + 1)); }
  A.arcStreak(C, [P1(10), P1(l * 0.4), P1(l - 190)], 2, 10, { col: '#fff2c8' });
  A.fbar(C, [[690, 486], [1080, 486]], 18, w(8));
  const F = { spine: [[880, 780], [880, 660], [888, 536], [900, 424], [930, 344]], k: 1.14, face: -1, head: -4, L, lit, eyes: 'wide', seed: 5, glow: 0.15 }, M = A.cloak(C, F), S = (a, b, c, ex) => A.sleeve(C, a, b, c, 1.08, Object.assign({ col: M.col, rim: M.rim, op: 0.9, lw: 3.2, hand: 'fist', drop: 8 }, ex)); S([966, 440], [1066, 486], [1044, 560]); S([842, 440], [694, 482], [684, 556]);
  // the writ, nailed on by the bolt, its foot still flying
  const p = P1(l + 6); A.pierce(C, [p[0] + 6, p[1] + 4], u, 0.8, { runs: [[4, 60]], lit }); A.writ(C, [p[0] + 2, p[1] - 10], 146, 172, { lean: 14, at: 0.5, seed: 5 }); { const h = [p[0] + 4, p[1] + 2]; A.bleed(C, [h[0] - 2, h[1] + 10], 52, 4.6, 5); A.bleed(C, [h[0] + 9, h[1] + 8], 26, 3.4, 8); C.raw('<g filter="url(#fig)">'); A.bolt(C, [h[0] + u[0] * 62, h[1] + u[1] * 62], u, 230, { w: 15, head: 'heavy', keep: [61, 500], vane: ['#fff0cc', '#d8b888'] }); C.raw('</g>');
    // the hole in the sheet over the shaft's end: torn paper curled out toward us, blood coming through from behind
    const a = Math.atan2(u[1], u[0]) * 57.3; C.raw(`<g transform="translate(${h.map(f)}) rotate(${f(a)})"><path d="${smooth([[14, -9], [4, -14], [-3, -9], [-8, -4], [-4, 1], [-9, 6], [-2, 11], [6, 14], [15, 8], [18, -1]], true, 0.5)}" fill="#3a0806"/><path d="M-3,-9L-15,-15L-8,-4ZM-9,6L-20,11L-2,11ZM4,-14L6,-24L14,-9ZM6,14L12,24L15,8Z" fill="#f4e4bc" stroke="#2a1a10" stroke-width="2" stroke-linejoin="round"/></g>`); }
  // the dock's front, near us
  A.fbar(C, [[640, 590], [1140, 590]], 22, w(11)); for (let i = 0; i < 9; i++) A.fbar(C, [[664 + i * 58, 602], [664 + i * 58, 640]], 14, w(i + 20));
  return C.svg();
};
