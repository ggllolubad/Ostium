'use strict';
// Letting Cut (helper G, 2026-12-22). A grape press house at evening. His blade has gone in at the foe's cuff and slit the sleeve open from inside -> blood runs out of the cuff into the must tub, as the wine runs from the press's spout behind it.
// Anchor: the cuff and what runs from it. Layers: press house, spout, wine -> tub -> hand -> sleeve, blade in the slit -> blood -> blade's outer part, fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), T3 = require('../parts_du3'), X = require('../parts_x1'), T = require('../parts_du7'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('du_letting_cut', { land: [660, 400] }); const { lip } = T.pressHouse(C), rim = '#ffdca4';
  T.woodTub(C, [352, 508], 80, 96, {}); PV.fbar(C, [[278, 408], [312, 414], [342, 422]], 19, { t: 6, seed: 3, pal: { base: '#6e4c30', dark: '#1e1009', lite: '#b08458', edge: '#ffdca4' } });
  T.pour(C, [[342, 422], [354, 444], [357, 470], [355, 508]], 9, { body: '#8a2a5c', dark: '#1c0612', lite: '#f8b0d0', deep: '#40102a' });
  T.woodTub(C, [704, 560], 172, 130, { fill: '#5c1420', lit: '#ff8c78' });
  // the foe's arm from the right frame edge
  const up = [[1150, 0], [980, 60], [800, 148], [636, 232]], lo = [[1150, 310], [1000, 340], [860, 380], [712, 420]];
  T.bigSleeve(C, up, lo, { rim, folds: [[[1130, 60], [1010, 96], [890, 158]], [[1140, 262], [1030, 290], [930, 330]], [[1130, 290], [1060, 306], [990, 326]], [[770, 188], [738, 226], [728, 270]]] });
  // the blade: from below into the cuff, along inside, and out through the cloth it has opened
  const g = [492, 520], tip = [968, 214], a = U.ang(g, tip), len = Math.hypot(tip[0] - g[0], tip[1] - g[1]), Q = d => [g[0] + Math.cos(a * U.D2) * d, g[1] + Math.sin(a * U.D2) * d], k = 2.5;
  const n = [Math.sin(a * U.D2), -Math.cos(a * U.D2)], P = (d, o) => { const q = Q(d); return [q[0] + n[0] * o, q[1] + n[1] * o]; };
  // the rip: open at the cuff, closing toward the point; its two edges ragged, the arm's wet cut inside
  const rip = (z, e = 0) => T.S([P(212 - e, 62 * z), P(262, 50 * z), P(306, 45 * z), P(348, 34 * z), P(392, 29 * z), P(436, 17 * z), P(478, 9 * z), P(506, 0), P(474, -10 * z), P(430, -22 * z), P(388, -28 * z), P(340, -39 * z), P(300, -42 * z), P(250, -54 * z), P(222 - e, -58 * z)], 0.45);
  C.raw(`<path d="${rip(1.16)}" fill="${rim}" stroke="${INK}" stroke-width="4"/><path d="${rip(1)}" fill="#1c0807" stroke="${INK}" stroke-width="4"/>`);
  T.inside(C, rip(1), () => { C.raw(`<path d="${T.S([P(190, 34), P(280, 30), P(380, 18), P(470, 4), P(380, -18), P(280, -30), P(190, -36)], 0.8)}" fill="#a4170e"/><path d="${T.S([P(200, 22), P(300, 19), P(420, 7), P(300, -19), P(200, -22)], 0.8)}" fill="#5c0a06"/>`); X.line(C, [P(214, 29), P(300, 24), P(390, 13)], 4, '#ff9a80', 0.7); });
  for (const [d, o, m] of [[300, 50, 1], [366, 36, 1], [330, -46, -1], [412, -29, -1]]) { const q = P(d, o), e = P(d - 16, o + m * 13); X.line(C, [q, P(d - 4, o + m * 8), e], 6, INK); X.line(C, [q, P(d - 4, o + m * 8), e], 2.8, rim); }
  T.inside(C, rip(0.98) + T.PL([P(462, -40), P(700, -40), P(700, 40), P(462, 40)]), () => { const B = U.rapier(C, g, a, len, { k, part: 'blade' }); T.smear(C, B.at, 0.5, 0.93, k); });
  for (const [d, o, L, w] of [[316, -46, 40, 8], [398, -32, 78, 9]]) T3.drip(C, P(d, o), L, w, d);
  // the hand out of the cuff's dark mouth
  C.raw(`<path d="${T.S([[600, 302], [640, 282], [690, 286], [716, 318], [700, 360], [650, 366], [606, 348]], 0.8)}" fill="#0f0b0a" stroke="${rim}" stroke-width="4"/>`); PV.foeHand(C, [622, 326], [-0.95, 0.3], 1.8, { type: 'open', col: '#0f0b0a', rim, op: 0.95, lw: 2.8, flip: true }); C.raw(`<path d="${T.S([[606, 306], [640, 288], [690, 292], [708, 318], [692, 354], [650, 360], [612, 344]], 0.8)}" fill="#0f0b0a"/>`);
  // the run from the cuff: brimming along its lower lip, then falling in ropes
  C.raw(`<path d="${T.S([[652, 372], [690, 366], [736, 380], [744, 404], [716, 418], [690, 412], [664, 396]], 0.8)}" fill="#a4170e"/>`); T3.curtain(C, [668, 396], [736, 414], 562, { n: 3, seed: 9, drift: -10, narrow: 0.6, join: 0.3, w: 1.5 });
  T.inside(C, T.PL([[380, 200], [672, 200], [690, 612], [380, 612]]), () => U.rapier(C, g, a, len, { k, part: 'blade' }));
  for (const rx of [52, 84]) C.raw(`<ellipse cx="690" cy="566" rx="${rx}" ry="${rx * 0.2}" fill="none" stroke="#ff8a74" stroke-width="3" opacity="0.55"/>`); for (const [x, y, r] of [[640, 540, 4], [622, 552, 3], [742, 538, 4], [764, 552, 3], [656, 524, 3], [726, 520, 3]]) C.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="#b01c12" stroke="#2c0403" stroke-width="1.4"/>`);
  // his arm, up out of the lower corner
  const R = U.fit(C, 'duelist', { torso: 0, head: 0 }, { at: [96, 1236], scale: 2.6, hide: ['rapier', 'dagger'] }, { n: g, flip: '' }); U.rapier(C, g, a, len, { k, part: 'hilt' }); K.lit(C, () => R.top(['upperarm_n', 'forearm_n', 'hand_n']), { dx: 6, dy: -4, rim });
  return C.svg();
};
