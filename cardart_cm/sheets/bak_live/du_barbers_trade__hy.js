'use strict';
// Barber-Surgeon (seen close, from the waist up). Chain: a foe's arm reaches in across the duelist -> he lays the
// barber's straight razor (the card's own) on its forearm near the wrist and draws it toward himself, as a surgeon
// opens a vein to let blood -> a neat cut lies open along the arm behind the razor's point and the blood runs from it
// over the side of the arm and drips in a measured line (Bleed 2), the letting that does his side good (Heal).
// Anchor: the razor's traced edge (trace/du_barbers_trade.json, line 'edge'), pinned in his fist. The foe is placed
// FROM that edge: the top of its forearm lies under it. The cut and the blood are placed from the forearm's own edges.
// Layers: foe (at the hero's scale: this is a close crop) -> razor -> hero (fist over the handle) -> cut -> blood.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_barbers_trade', { land: [700, 300] });
  const pose = { torso: 6, head: 16, upperarm_n: -24, forearm_n: -50, hand_n: 10, upperarm_f: -100, forearm_f: 0, cape: -10 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [280, 650], scale: 1.75, hide: ['rapier', 'dagger'], hand: 'hand_n' });
  const G = D.grip(R), id = 'du_barbers_trade', gI = [180, 680], eI = [283, 477], hs = 0.31, Lh = Math.hypot(eI[0] - gI[0], eI[1] - gI[1]) * hs;
  const a = G.ang - D.deg([eI[0] - gI[0], eI[1] - gI[1]]), at = q => P.pinAt(gI, G.g, a, hs, q);
  const E = D.feats(id).lines.edge.map(at), e0 = E[0], e1 = E[E.length - 1], ue = D.norm([e1[0] - e0[0], e1[1] - e0[1]]);
  const tip = e1, c = [e0[0] + (e1[0] - e0[0]) * 0.74, e0[1] + (e1[1] - e0[1]) * 0.74];   // where the edge bears on the arm
  // the foe's forearm lies along the razor's edge, wrist toward him; the foe is as big as he is (hero scale 1.75)
  const th = Math.atan2(ue[1], ue[0]), Fo = { h: 790, F: [[-200 + 95 * Math.cos(th), -426 + 95 * Math.sin(th)], [-200, -426]] };
  const m = hy.foe(C, 'reach', Object.assign({ at: [0, 0], measure: true }, Fo)), A0 = D.foeArm(m), t0 = 0.9, q0 = A0.top(t0, 0.9);
  const F = hy.foe(C, 'reach', Object.assign({ at: [c[0] - q0[0], c[1] - q0[1]] }, Fo)), A = D.foeArm(F);
  K.lit(C, () => { D.hold(C, R, 'n', id, gI, eI, Lh); R.draw(); });
  // the cut behind the razor's point: along the arm, just inside its upper edge, from the point back toward the elbow
  const tt = Math.max(0, ((tip[0] - A.e[0]) * A.u[0] + (tip[1] - A.e[1]) * A.u[1]) / A.L);   // the point's place along the forearm
  const ta = tt - 0.86, tb = tt - 0.08, g0 = A.top(ta, 0.5), g1 = A.top(tb, 0.5), gm = A.top((ta + tb) / 2, 0.42);   // (t < 0 runs on up the arm past the elbow: the upper arm lies on the same line)
  D.gash(C, [g0, gm, g1], 9, { well: false });
  // the blood: wells along the cut, runs down over the side of the arm to its under edge, and drips from there
  const tr = tt - 0.34, r0 = A.top(tr, 0.36), r1 = A.c(tr), r2 = A.bot(tr, 0.98);
  D.bloodRun(C, [r0, [r1[0] + 1, r1[1]], r2, [r2[0], r2[1] + 30]], 8, 5);
  const tr2 = tt - 0.66, s0 = A.top(tr2, 0.36), s2 = A.bot(tr2, 0.7); D.bloodRun(C, [s0, A.c(tr2), s2], 5, 3.5);
  P.bloodDrop(C, [r2[0] + 1, r2[1] + 84], 6); P.bloodDrop(C, [r2[0] - 1, r2[1] + 150], 5); P.bloodDrop(C, [r2[0] + 1, r2[1] + 206], 4.2);
  return C.svg();
};
