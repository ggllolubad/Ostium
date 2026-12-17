'use strict';
// Stall. Chain: a foe has its cleaver up over its head for the blow -> the Oracle has thrown a weighted cord at the
// arm: the brass weight struck the forearm (a short slash of impact and a cut there), swung round it and wound the cord
// round the arm in three turns -> she leans back with both fists on the cord and holds it taut -> the blade is stopped
// in the air above the foe's head (Delay), the cut bleeds (Deal 4); the weight still swings on its short free end.
// Anchor: the foe's forearm (foeArm: its drawn edges). The turns cross it edge to edge (one helix, coilFoe), the taut
// cord arrives at the lower edge of the turn nearest the wrist, the free end leaves the upper edge of the turn nearest
// the elbow and the weight hangs from it, swung out (pinned by the traced top of its own body). Her near fist is
// solved to her waist and her far fist onto the taut line itself.
// Layers: foe -> impact slash and cut on the forearm -> the Oracle -> middle turn -> last turn + free end -> weight ->
// first turn + taut cord through her far fist to her near fist -> slack to the floor -> both fists again.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_stall', { land: [640, 250] }); P.inkDefs(C);
  const id = 'or_stall', F = O.feats(id), CORD = { col: '#c09a5c', dark: '#5a3c1a', lite: '#f2dcaa' };
  // the raised arm drawn longer in the forearm than the stock pose, so the cord has room to lie in turns on it
  const Fo = hy.foe(C, 'raise', { at: [890, 612], h: 480, F: [[-128, -446], [-186, -620]] }), A = O.foeArm(Fo);
  P.ground(C, 880, 130, 606, 0.45);
  // where the weight struck: the outer edge of the forearm, in the gap between the upper two turns
  const hitP = A.top(0.51, 0.95), cut = [A.c(0.47), A.top(0.5, 0.6), A.top(0.53, 1.0)];
  O.gash(C, cut, 9, { well: false });
  P.blood(C, A.top(0.47, 0.8), 5, { runs: 1, run: 30, fleck: 0 });
  // the impact: short slashes thrown off the arm round the struck point, away from the arm
  // the impact: a few short uneven dry strokes thrown off the struck edge, away from the arm, and a little light there
  C.glow(hitP[0], hitP[1], 34, '#f6e2b0', 0.4);
  for (const [da, L, w] of [[-0.6, 22, 3.4], [-0.1, 34, 4.2], [0.45, 26, 3.4], [0.95, 16, 2.6]]) { const d = O.norm([A.n[0] * Math.cos(da) - A.u[0] * Math.sin(da), A.n[1] * Math.cos(da) - A.u[1] * Math.sin(da)]), s0 = [hitP[0] + d[0] * 10, hitP[1] + d[1] * 10];
    P.dry(C, [s0, [s0[0] + d[0] * L * 0.5, s0[1] + d[1] * L * 0.5], [s0[0] + d[0] * L, s0[1] + d[1] * L]], w, '#f4e6c8', { dry: 0.5, body: true, op: 0.95, bristles: 2 }); }
  const o = { at: [250, 372], scale: 1.0, hide: ['hourglass', 'robe_front'], hand: 'hand_n' }, base = { torso: -16, head: -4, hand_n: 0, hand_f: 0 };
  // the taut cord: from her near fist at her waist to the lower edge of the turn nearest the wrist
  const entry0 = A.bot(0.7, 1.1), bn = O.reach(C, base, 'n', [o.at[0] + 96, o.at[1] - 34], o), nf0 = bn.q;
  const bf = O.reach(C, bn.pose, 'f', O.lerp(nf0, entry0, 0.19), o), R = O.hero(C, bf.pose, o), nf = R.fist('n'), ff = R.fist('f');
  P.ground(C, 250, 150, 668, 0.4);
  R.put();
  // the free end: off the upper edge of the last turn, down and swung out to the right; the weight on it
  const ex = A.top(0.3 - 0.45 * 0.2, 1.1), sw = 20 * Math.PI / 180, L = 46, bobTop = [ex[0] + Math.sin(sw) * L, ex[1] + Math.cos(sw) * L];
  const free = [[ex[0] + 6, ex[1] + 16], [bobTop[0] - 6, bobTop[1] - 18], bobTop];
  const T = O.coilFoe(C, A, { turns: 3, t0: 0.3, t1: 0.7, w: 7, inn: [nf, ff], out: free, col: CORD });
  const H = O.place(id, F.points.knot, bobTop, -sw * 180 / Math.PI, 0.13);
  O.drawPin(C, H, { clip: F.regions.bob });
  // the slack behind her near fist: it drops to the floor and lies there in a loose turn
  const hb = R.bbox('hand_n'), e = [hb[0] + 6, nf[1] + 4];
  S.rope(C, [nf, e, [e[0] - 22, e[1] + 30], [e[0] - 30, e[1] + 120], [e[0] - 18, e[1] + 200], [e[0] - 60, e[1] + 250]], 7, CORD);
  R.over(['hand_f', 'hand_n']);
  C._R = R; return C.svg();
};
