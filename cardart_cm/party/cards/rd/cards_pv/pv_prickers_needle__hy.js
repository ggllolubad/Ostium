'use strict';
// Pricker's Needle (redrawn 2026-12-23). The record room of the court, by lamplight. He has the foe by the wrist, its arm drawn out between them, bent at the elbow, and drives a long needle down into the forearm -> the blue ward that stood round it goes to pieces from that point outward -> the foe jerks its head away, the other hand up beside it.
// Nothing binds it; he holds the one wrist. Layers: room -> ward -> its arm -> foe over the shoulder -> him -> his fists, needle -> shards.
const K = require('../r2kit'), T9 = require('../parts_pvt'), A = require('../parts_pv'), X1 = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_prickers_needle', { land: [560, 330] }), lit = '#ffd8a0', L = [600, 160]; Z.recordRoom(C); A.halo(C, [560, 300], 380, 0.5, '#ffc070');
  G.soft(C, 330, 604, 130, 12, 0.7); S.wardBreak(C, [312, 350], 214, 300, { open: [292, 418], seed: 6 });
  const s = 0.94, el = [420, 452], w = [574, 370], hole = [488, 408], g = [590, 292], o = { at: [784, 396], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, F = U.fit(C, 'pursuivant', { torso: 12, head: 14 }, { at: o.at, scale: s, rot: 0, mirror: true }, { feet: { n: [856, 596], f: [726, 598] } }), ga = Math.atan2(g[1] - hole[1], g[0] - hole[0]) * 57.3; for (const x of [856, 726]) G.soft(C, x - 8, 612, 56, 8, 0.7);
  const arm = () => { const a = [338, 352], u = [el[0] - a[0], el[1] - a[1]], P = (t, o) => [a[0] + u[0] * t - u[1] * o, a[1] + u[1] * t + u[0] * o]; G.clip(C, G.PLc([P(0.34, -9), P(0.34, 9), P(9, 9), P(9, -9)]), () => V.foeReach(C, a, el, [568, 374], 0.76, { rim: '#f4cc94' })); S.flatHand(C, [594, 380], 76, 0.7, { back: 26, rim: '#f4cc94', sq: 0.86, spread: 0.9, shadow: 0 }); };
  const M = Y.foe(C, [[352, 610], [346, 506], [326, 406], [296, 318], [284, 268]], 0.92, 1, { L, lit, eyes: 'wide', seed: 7, head: -22, rimW: 4, alw: 4, glow: 0.12 }); M.arm([292, 326], [176, 320], [146, 214], 'open', true);
  const him = x => G.man(C, F.pose, { ...o, ...x }, { f: { to: w, hand: 'fist', grip: 154 }, n: { to: g, hand: 'fist', grip: ga }, mid: H => { H.arm('f'); H.hand('f'); if (!x.only) { H.arm('n'); H.hand('n'); return; } H.card(() => PR.gloveFist(C, w, 148, 1.12, { fa: 10 })); H.card(() => { V.withRaw(C, t => /<circle/.test(t) && t.includes('fill="#e8dcbc"') ? t.replace(/r="[\d.]+"/, 'r="8.5"').replace('fill="#e8dcbc"', 'fill="#5a3a20"') : t, () => Z.pricker(C, g, hole, { up: 44 })); }); H.arm('n'); H.card(() => PR.gloveFist(C, g, ga, 1.1, { fa: 12 })); } }).put();
  him({}); arm(); him({ only: 'upper', glow: 0 });
  A.halo(C, hole, 60, 0.6, '#cfe8ff'); S.gore(C, [hole[0], hole[1] + 2], 0.62, { runs: [[2, 74, 3]], R: 10, seed: 5 });
  A.wardPlates(C, [[504, 244, 20], [462, 290, 24], [548, 216, 11], [470, 206, 15], [462, 520, 18], [510, 512, 13], [424, 226, 17], [530, 190, 10], [556, 470, 10]], { seed: 8 });
  return C.svg();
};
