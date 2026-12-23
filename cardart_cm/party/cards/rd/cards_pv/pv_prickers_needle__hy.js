'use strict';
// Pricker's Needle (redrawn 2026-12-23). The record room of the court, by lamplight. He has the foe by the wrist, its arm drawn out straight between them, and drives a long needle down into the forearm -> the blue ward that stood round it goes to pieces from that point outward -> the foe jerks its head away, the other hand up beside it.
// Nothing binds it; he holds the one wrist. Layers: room -> ward -> foe -> him -> its arm -> his fists, needle -> shards.
const K = require('../r2kit'), A = require('../parts_pv'), X1 = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_prickers_needle', { land: [560, 330] }), lit = '#ffd8a0', L = [600, 160]; Z.recordRoom(C); A.halo(C, [560, 300], 380, 0.5, '#ffc070');
  G.soft(C, 290, 604, 130, 12, 0.7); S.wardBreak(C, [268, 350], 214, 300, { open: [292, 418], seed: 6 });
  const M = Y.foe(C, [[300, 610], [294, 506], [270, 406], [236, 318], [222, 268]], 0.92, 1, { L, lit, eyes: 'wide', seed: 7, head: -22, rimW: 4, alw: 4, glow: 0.12 }); M.arm([232, 326], [120, 320], [92, 214], 'open', true);
  const s = 0.94, w = [574, 330], hole = [486, 322], g = [556, 196], o = { at: [800, 396], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, F = U.fit(C, 'pursuivant', { torso: 12, head: 14 }, { at: o.at, scale: s, rot: 0, mirror: true }, { feet: { n: [872, 596], f: [742, 598] } }), ga = Math.atan2(g[1] - hole[1], g[0] - hole[0]) * 57.3; for (const x of [872, 742]) G.soft(C, x - 8, 612, 56, 8, 0.7);
  const arm = () => { V.foeReach(C, [282, 346], [388, 372], [560, 330], 0.94, { rim: '#f4cc94' }); S.flatHand(C, [600, 326], -4, 0.82, { rim: '#f4cc94', sq: 0.8, spread: 1, shadow: 0 }); };
  const him = x => G.man(C, F.pose, { ...o, ...x }, { f: x.only ? null : { to: w, hand: 'fist', grip: 176 }, n: { to: g, hand: 'fist', grip: ga }, mid: H => { if (!x.only) { H.arm('f'); H.hand('f'); } }, top: H => { if (!x.only) { H.arm('n'); H.hand('n'); return; } H.card(() => PR.gloveFist(C, w, 176, 1.14, { fa: 20 })); H.card(() => { V.withRaw(C, t => /<circle/.test(t) && t.includes('fill="#e8dcbc"') ? t.replace(/r="[\d.]+"/, 'r="8.5"').replace('fill="#e8dcbc"', 'fill="#5a3a20"') : t, () => Z.pricker(C, g, hole)); }); H.arm('n'); H.card(() => PR.gloveFist(C, g, ga, 1.1, { fa: 12 })); } }).put();
  him({}); arm(); C.raw('<path d="M262,262L312,300L322,336L300,388L236,392L226,300Z" fill="#0b0908"/><path d="M272,268Q290,296 318,306L352,322" fill="none" stroke="#f4cc94" stroke-width="4" stroke-linecap="round"/>'); him({ only: 'arms', glow: 0 });
  A.halo(C, hole, 60, 0.6, '#cfe8ff'); S.gore(C, [hole[0], hole[1] + 2], 0.62, { runs: [[2, 74, 3]], R: 10, seed: 5 }); { const q = [hole[0] + 6, hole[1] - 14]; void q; }
  A.wardPlates(C, [[474, 236, 20], [428, 270, 26], [520, 256, 13], [440, 196, 15], [404, 404, 20], [452, 430, 14], [380, 210, 17], [500, 176, 10], [512, 404, 11]], { seed: 8 });
  return C.svg();
};
