'use strict';
// Cut Short (file id or_cut_the_cord; OS, 2026-12-23). A spinning room, morning. One bright red thread runs from the great wheel's spindle across the room into the foe's breast: its life -> she brings her shears down on it from above, a fist in each ring; the thread lies in the bite between the two edges,
// half through and fraying -> and already the foe is going to ash from the feet up, a hand at the place where the thread goes in. Anchor: the shears' bite on the thread.
// Layers: room -> wheel -> foe going to ash -> her -> far half of the shears -> thread -> near half -> fists -> frayed ends.
const { K, PV, U, X, Y, Q, N, hy, f, INK, rng, line, body, S, clip, PL, armFrom, armOver, LOG, P2 } = require('../parts_ors'), O = require('../parts_or2'), H2 = require('../parts_hx2'), LX = require('../parts_lx');
module.exports = () => {
  const C = hy.card('or_cut_the_cord', { land: [760, 300] }), L = [660, 160], lit = '#ffe8c4', r = rng(6); X.spinRoom(C); H2.spinWheel(C, [560, 418], 124, 582);
  const e = [930, 372], b = [452, 424], P0 = [640, 272], aS = 50, op = 11, at = t => [b[0] + (e[0] - b[0]) * t, b[1] + (e[1] - b[1]) * t]; X.ashHeap(C, [[840, 596], [930, 590], [1010, 594], [1060, 600]], 16, { seed: 3 });
  // where the thread meets the two inner edges
  const hit = s => { const t = (aS + s * op) * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], v = [e[0] - b[0], e[1] - b[1]], d = u[0] * v[1] - u[1] * v[0], w = [b[0] - P0[0], b[1] - P0[1]]; const k = (w[0] * v[1] - w[1] * v[0]) / d; return [P0[0] + u[0] * k, P0[1] + u[1] * k]; }, h1 = hit(1), h2 = hit(-1), cut = [(h1[0] + h2[0]) / 2, (h1[1] + h2[1]) / 2];
  X.ashAway(C, () => { Y.foe(C, [[946, 604], [950, 520], [952, 436], [944, 360], [920, 306]], 0.96, -1, { head: 16, L, lit, eyes: 'wide', seed: 5, glow: 0.14, shadow: false, far: { el: [1016, 486], wr: [1034, 420], hand: 'open' }, near: { sh: [968, 372], el: [1008, 462], wr: [948, 388], hand: null, drop: 0 } }); }, 480, 600, [830, 1070], { dir: [1, -0.55] });
  H2.spindle(C, [404, 414], [500, 432], { cop: 0 }); body(C, S([[424, 408], [446, 396], [470, 410], [488, 428], [462, 440], [438, 434]]), { col: '#a8241c', dark: '#3a0806', lite: '#ff9a80', w: 4, r: 6 }); for (let i = 0; i < 5; i++) line(C, [[434 + i * 10, 404 + i * 2], [440 + i * 10, 434 + i * 1.6]], 2, '#5a0c08', 0.7);
  const th = q => O.redThread(C, q, 6.5, { shadow: false }), lt = { dx: 6, dy: 3, rim: lit }, sh = () => X.shears(C, P0, aS, op, 236, 116, 36, { opH: 20 }), n0 = C.body.length, S0 = sh(); C.body.length = n0;
  const o = { at: [186, 482], scale: 1.32, torso: 10, head: 6, lit: lt }, grip = (rc, t, a, z) => LX.ringGrip(C, [rc[0] + Math.cos(t / 57.3) * 42, rc[1] + Math.sin(t / 57.3) * 42], a, 10, { k: 1.16, ...z }), gU = grip(S0.up.rc, 190, 4, { th: -1, sk: '#b8a592' }), gD = grip(S0.dn.rc, 172, -8, { th: 1 }), R = Q.seer(C, o, { f: { to: gU.wr, hand: 'none', draw: gU.back, dir: [0, 1] }, n: { to: gD.wr, hand: 'none', draw: gD.back, dir: [0, 1] } });
  LOG(`cut hit ${P2(h1)} ${P2(h2)} rings ${P2(S0.up.rc)} ${P2(S0.dn.rc)} nS ${P2(R.n.S)} fS ${P2(R.f.S)} fE ${P2(R.f.E)} nE ${P2(R.n.E)}`); R.draw();
  PV.halo(C, cut, 120, 0.5, '#ff6a50'); PV.halo(C, e, 60, 0.6, '#ff6a50'); th([b, at(0.2), cut]); sh(); th([cut, h2, at(0.8), e]);
  // the bite: the thread runs under the lower blade, between the edges, over the upper one; its end in the foe's fist
  { const M = { col: '#0c0807' }; PV.gripFist(C, [e[0] + 4, e[1] + 4], [Math.cos(-0.11), Math.sin(-0.11)], 0.98, { col: M.col, rim: lit, op: 0.95 }); }
  // both hands are closed on the rings: palms behind the steel (drawn with her), fingers through the holes and over the front
  gU.front(); gD.front();
  for (const [x, s] of [[cut[0] - 5, -1], [cut[0] + 5, 1]]) for (let i = 0; i < 6; i++) { const a = (r() - 0.5) * 2.4, l = 14 + r() * 18; line(C, [[x, cut[1]], [x + s * l * 0.4, cut[1] + a * 8], [x + s * l * (0.5 + r() * 0.4), cut[1] + a * 18]], 2.2, r() < 0.5 ? '#ff7a60' : '#c8281c'); }
  return C.svg();
};
