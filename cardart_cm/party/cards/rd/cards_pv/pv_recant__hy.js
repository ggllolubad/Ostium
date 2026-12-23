'use strict';
// Recant (restaged 2026-12-23). A bishop's court by day, He has come up to the foe and holds the sealed writ out in front of its face, the page turned to it -> it reads, its hand comes up, and the shell of light round it tears open on that side -> the light is drawn off it, down and across -> onto the door of the Bulwark, who kneels between them, a step ahead of him.
// 3D: he stands at the left, the Bulwark kneels in front of him and nearer to us, the foe faces them at the right. The writ hangs over the Bulwark's helm, near the foe. Layers: hall -> foe, open shell -> him, writ -> ward stream -> Bulwark, door -> light on the door.
const K = require('../r2kit'), A = require('../parts_pv'), Z = require('../parts_pv3'), T = require('../parts_tu'), S = require('../parts_pvs'), G = S.G, W = require('../parts_bw'), OE = require('../parts_grip'), Z5 = require('../parts_bw5'), F2 = require('../parts_fix2'), PR = require('../parts_pvr'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_recant', { land: [700, 260] }), s = 0.78, lit = '#f0e4c8', o = { at: [338, 366], scale: s, lit: { dx: -5, dy: 4, rim: lit } }, base = { torso: 9, head: -4, thigh_f: -13, shin_f: 2, thigh_n: 12 };
  PR.courtHall(C, { bench: null, wins: [[96, 78], [330, 78], [724, 78], [1040, 78]] });
  const X0 = -50, F = { spine: [[966 + X0, 584], [964 + X0, 500], [966 + X0, 412], [980 + X0, 336], [994 + X0, 292]], k: 0.72, face: -1, head: 4, L: [560, 160], lit, eyes: 'wide', seed: 13, glow: 0.24, near: { el: [902, 436], wr: [846, 380], hand: 'open' }, far: { el: [1004, 392], wr: [1020, 318], hand: 'open', sh: [946, 352] } };
  G.soft(C, 916, 588, 130, 13, 0.7); A.halo(C, [930, 370], 330, 0.3, '#8cc0ff'); A.cloak(C, F);
  { const n = C.body.length; A.wardEgg(C, [936, 366], 158, 250, { open: [138, 232], seed: 11, cracks: 0 }); const q = C.body.splice(n).filter(e => !(/stroke-width="2.6"/.test(e) && /opacity="0.85"/.test(e))); C.body.push(...q); T.branchCracks(C, [[838, 176, -8, 80], [832, 188, 52, 50], [828, 548, 22, 74], [1090, 330, 150, 34]], { seed: 6 }); }
  G.soft(C, 324, 592, 150, 12, 0.65);
  const g = [572, 112], arms = { f: { to: g, hand: 'fist', grip: -84, elbow: 1 }, n: { to: [384, 356], hand: 'fist', grip: 190 } };
  function sheet() { PR.patched('./parts_pv3', [['u0: 0.1, u1: 0.92, v0: 0.22', 'u0: 0.12, u1: 0.8, v0: 0.22'], ["nameRow(C, M, 0.12, 0.17, { h: 0.034, n: 7,", "nameRow(C, M, 0.14, 0.17, { h: 0.034, n: 6,"]]).turnedSheet(C, [g[0] - 16, g[1] - 14], [g[0] + 2, g[1] + 188], [g[0] + 74, g[1] - 2], [g[0] + 80, g[1] + 168], { seed: 7, rows: 8 }); }
  G.man(C, base, o, { ...arms, mid: H => { H.arm('f'); H.back('f'); H.card(sheet); H.hand('f'); H.arm('n'); H.back('n'); H.hand('n'); } }).put();
  // the ward comes off the foe's shell in one torn sheet and is drawn down onto the door
  Z.wardPeel(C, [[840, 236], [800, 224], [752, 250], [706, 306], [664, 366]], [[822, 330], [784, 336], [748, 368], [706, 430], [668, 482]], { seed: 6, rents: 0, strands: 7 });
  // the Bulwark, down on one knee behind his door, both hands on its back edge
  const q = [[556, 338], [662, 356], [648, 604], [546, 590]]; G.soft(C, 500, 596, 170, 13, 0.75);
  const B = W.him(C, { torso: 16, head: -10 }, { at: [414, 474], scale: 0.7, feet: { n: [292, 578], f: [492, 577] } }, { n: { to: [552, 470], len: 1.4, bend: 1 }, f: { to: [548, 376], len: 1.5, bend: 1 } });
  F2.noFists(C, B, () => B.draw()); Z5.hisDoor(C, q, { edge: 'l', th: [-22, 7], top: [-22, 7], kn: 'r', lx: 1 }); OE.overEdge(C, [548, 388], 0, 0.86); OE.overEdge(C, [544, 476], 0, 0.86);
  // on the door: the light lies over its boards, brightest where the stream strikes, still spreading
  { const d = K.smooth([[558, 344], [606, 348], [660, 360], [656, 470], [648, 600], [600, 596], [550, 588], [552, 460]], true, 0.12); A.halo(C, [650, 430], 130, 0.7, '#bfe0ff'); C.raw(`<path d="${d}" fill="#7cbcff" opacity="0.26" filter="url(#soft2)"/><path d="${d}" fill="#a8d4ff" opacity="0.16"/><path d="${d}" stroke="#7cbcff" stroke-width="15" fill="none" opacity="0.6" filter="url(#soft)"/><path d="${d}" stroke="#eaf6ff" stroke-width="4" fill="none"/>`); C.raw('<path d="M654,392Q622,410 584,396M656,440Q616,452 572,438M652,492Q622,504 590,494" stroke="#f4fbff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>'); }
  A.wardPlates(C, [[782, 414, 14], [748, 470, 12], [758, 196, 12], [716, 236, 10], [806, 470, 10]], { seed: 4 });
  void f; return C.svg();
};
