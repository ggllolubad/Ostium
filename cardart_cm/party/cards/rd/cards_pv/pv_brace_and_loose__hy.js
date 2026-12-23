'use strict';
// Brace and Loose (repair 2026-12-21). In a churchyard, at the right, facing left: he has laid the bow's fore-end across the top
// of a headstone, fist clamped over both, and let go -> the bolt has gone right through the first foe, which folds over the
// hole, and stopped in the breast of the second, which it throws back against a grave.
// 3D: the headstone stands just in front of him and no wider than his hand is long, so he is seen whole; the foes in line,
// six and nine paces off.
// Layers: sky, moon, chapel, tree -> turf, far stones -> foe two, bolt -> foe one, spray -> near stones -> him, headstone, bow3, fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), G = require('../parts_pv4'), V = require('../parts_pv5'), Q6 = require('../parts_pv6'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_brace_and_loose', { land: [420, 280] }), s = 0.86, r = A.rng11(3), base = { torso: 8, head: 2, thigh_f: -63, shin_f: 44, thigh_n: -18, shin_n: 78 }, o = { at: [962, 432], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: '#efe0b0' } };
  A.nightSky(C, { moon: [566, 116], mr: 58, hor: 430, seed: 31, low: '#54503f', roofs: [[[-10, 450], [-10, 372], [90, 352], [240, 366], [420, 356], [640, 372], [820, 350], [1130, 366], [1130, 450]], [[640, 440], [640, 250], [704, 176], [768, 250], [768, 440], [640, 440]], [[676, 210], [676, 120], [704, 52], [732, 120], [732, 210]], [[768, 440], [768, 300], [800, 262], [1010, 262], [1040, 300], [1040, 440]]] });
  for (const [x, y, w, h] of [[690, 142, 9, 26], [712, 142, 9, 26], [816, 330, 16, 50], [872, 330, 16, 50], [930, 330, 16, 50]]) C.raw(`<path d="M${x},${y + h}v${-h * 0.6}q${w / 2},${-h * 0.6} ${w},0v${h * 0.6}Z" fill="#c89a50" opacity="0.5"/>`);
  // a dead yew at the left edge
  C.raw(`<path d="M52,470Q70,330 44,220M56,330Q110,250 150,232M52,280Q10,210 -8,206M46,232Q60,150 110,110M44,220Q20,140 34,70M92,268Q120,220 118,180M70,170Q50,130 62,96" stroke="#0d0c0c" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M58,470Q76,330 50,226M60,328Q112,254 148,236" stroke="#c8c0a0" stroke-width="2" fill="none" opacity="0.45"/>`);
  A.turf(C, { gy: 424, L: [520, 300], lit: '#c0b48c', mid: '#464233' });
  for (const [x, y, w, h, l, kd] of [[300, 466, 44, 66, -5, 0], [612, 462, 40, 58, 4, 1], [1080, 474, 50, 78, 6, 0], [760, 456, 34, 48, -3, 0]]) A.headstone(C, [x, y], w, h, { lean: l, seed: x, kind: kd, col: [74, 70, 60], w3: 3 });
  A.headstone(C, [92, 560], 96, 150, { lean: -11, seed: 7, side: 1 });
  const R0 = G.bowman(C, base, o, { deg: 9, cant: 40, span: 1.2, gf: 1.95 }), X0 = R0.X, m0 = X0.muzzle, u = X0.u, P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  // foe two, stopped by the bolt
  const lit = '#efe0b0', LT = [520, 90], F2 = { spine: [[232, 572], [226, 480], [204, 398], [172, 330], [184, 276]], k: 0.66, face: 1, head: 16, L: LT, lit, seed: 14, eyes: 'wide', glow: 0.14, col0: '#080605', wind: 0.1, far: { el: [250, 330], wr: [306, 284], hand: 'open' }, near: { el: [250, 432], wr: [312, 470], hand: 'open' } }, M2 = A.cloakAt(C, F2), t2 = A.crossings(M2.outline, m0, u)[0], en2 = P1(t2 + 20), L = 168;
  const F1 = { spine: [[470, 606], [436, 498], [408, 392], [432, 290], [470, 236]], k: 0.84, face: 1, head: 4, L: LT, lit, seed: 5, eyes: 'wide', glow: 0.14, col0: '#080605' }, M1 = A.cloakAt(C, F1), ts = A.crossings(M1.outline, m0, u), enA = P1(ts[0] + 6), exA = P1(ts[ts.length - 1] - 8);
  A.cloak(C, F2); A.streak(C, exA, P1(t2 + 20 - 108), 15, { lines: 4 }); Q6.stuck(C, P1(t2 + 18), u, { L, out: 108, w: 13, k: 0.9, runs: [[2, 62, 3.8], [-8, 26, 2.8]] });
  // foe one, folding over the hole; both hands: one pressed to it, the other out for balance
  A.streak(C, P1(4), P1(ts[0] - 4), 20, { lines: 4, op: 0.6 }); A.tear(C, exA, u, 34, { n: 5, lit: '#d8c890' }); A.cloak(C, F1); G.bite(C, [exA[0] - u[0] * 8, exA[1]], u, 0.8, [[0, 54, 3.6], [8, 24, 2.6]]); { const c = { col: '#080605', rim: lit, op: 0.85, drop: 0, hand: 'open' }; A.sleeve(C, [474, 338], [520, 428], [574, 400], 0.82, c); }
  { const w = A.crossings(M1.outline, m0, u)[0], e = P1(w + 30); G.bite(C, e, u, 0.95, [[-3, 96, 4.4], [8, 130, 3.4], [-10, 44, 2.8]]); void lit; }
  for (const [d, dy, k] of [[18, 10, 5], [40, -6, 4], [62, 14, 3.4], [30, 26, 4], [84, 4, 2.8]]) P.bloodDrop(C, [exA[0] + u[0] * d, exA[1] + dy], k);
  // him, the headstone under the fore-end, the bow laid on it
  { const a = R0.J('foot_f'), b = R0.J('foot_n'); for (const q of [a, b]) C.raw(`<ellipse cx="${f(q[0])}" cy="${f(Math.max(a[1], b[1]) + 14)}" rx="50" ry="8" fill="#000" opacity="0.55" filter="url(#soft)"/>`); }
  void en2; R0.put(); C.raw('<path d="M792,296L858,330L862,398L792,398Z" fill="#23211b"/>'); { const top = X0.P(2.62, -13, 6); A.headstone(C, [top[0], 598], 112, 598 - top[1] + 2, { seed: 19, kind: 1, side: 1, col: [118, 110, 94], lit }); } G.clip(C, 'M600,150H846V460H600Z', () => G.bowman(C, base, { ...o, only: 'upper', glow: 0, lit: { dx: 5, dy: 4, rim: '#5a4c38' } }, { deg: 9, cant: 40, span: 1.2, gf: 1.95 }).put());

  return C.svg();
};
