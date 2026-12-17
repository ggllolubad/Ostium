'use strict';
// Magpie. Chain: a foe has its arm up to strike, elbow out, cleaver high -> the Oracle's magpie has left the perch
// she holds and landed on that raised arm -> it leans in and stabs its beak into the top of the raised arm by the elbow:
// the arm that is up is the arm that is open -> blood runs from it: the foe that means to attack is marked open
// (Deal 3; Vulnerable, and an Omen, if it means to attack).
// Anchor: the foe's raised upper arm (its drawn shoulder and elbow points, the capsule's measured radius for the top
// edge). The magpie's traced feet (trace/or__or_ill_omen.json) stand on that edge, the bird mirrored to face the
// shoulder and tipped forward about its front foot so the beak meets the arm; the wound is at the beak's tip. Her far
// fist holds the empty perch (the same cut-out, clipped to the traced stick) upright along her grip axis.
// Layers: foe -> the Oracle -> perch in her fist -> her fist again -> wound and blood -> magpie.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_ill_omen', { land: [600, 220] }); P.inkDefs(C);
  const id = 'or_ill_omen', F = O.feats(id);
  // the foe: upper arm raised out level with the shoulder, forearm up, cleaver high
  const Fo = hy.foe(C, 'raise', { at: [830, 612], h: 460, F: [[-236, -452], [-252, -606]] });
  P.ground(C, 830, 120, 606, 0.45);
  const sh = Fo.shoulder, el = Fo.elbow, u = O.norm([el[0] - sh[0], el[1] - sh[1]]); let n = [-u[1], u[0]]; if (n[1] > 0) n = [-n[0], -n[1]];
  const rad = t => (30 + (24 - 30) * t) * Fo.s * 0.92, edge = t => { const c = O.lerp(sh, el, t); return [c[0] + n[0] * rad(t), c[1] + n[1] * rad(t)]; };
  // the Oracle at the left, upright; her far fist holds the perch up, her near arm hangs
  const o = { at: [230, 380], scale: 0.98, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: -2, head: -10, upperarm_n: 34, forearm_n: 74, hand_n: 0, hand_f: 0 };
  const bf = O.reach(C, base, 'f', [372, 312], o), R = O.hero(C, bf.pose, o), ff = R.fist('f'), ax = R.gripAxis('f');
  P.ground(C, 230, 150, 668, 0.4);
  R.put();
  const pl = F.lines.perch, p0 = pl[0], p1 = pl[pl.length - 1], up = ax[1] < 0 ? ax : [-ax[0], -ax[1]];
  const sc = 0.135, gI = O.lerp(p0, p1, 0.3), Hp = O.along(id, gI, p1, ff, Math.atan2(up[1], up[0]) * 180 / Math.PI, Math.hypot(p1[0] - gI[0], p1[1] - gI[1]) * sc);
  O.drawPin(C, Hp, { clip: F.regions.strip, lit: false });
  R.over(['hand_f']);
  // the magpie: facing back along the arm toward the elbow (and her), its feet on the upper arm's top edge halfway out;
  // then tipped forward about its front foot until its beak meets the arm
  const fa = F.points.feet0, fb = F.points.feet1, Lf = Math.hypot(fb[0] - fa[0], fb[1] - fa[1]) * sc / Math.hypot(el[0] - sh[0], el[1] - sh[1]);   // fa: the front (beak side) foot
  const ea = edge(0.5), eb = edge(0.5 - Lf);
  const armA = Math.atan2(ea[1] - eb[1], ea[0] - eb[0]) * 180 / Math.PI, imA = Math.atan2(fa[1] - fb[1], fa[0] - fb[0]) * 180 / Math.PI;
  // how far it tips: the angle that puts the beak's traced tip on the upper arm's top edge, between it and the elbow
  const A = O.foeArm(Fo); let best = null;
  for (let tp = -6; tp >= -70; tp -= 1) { const H = O.place(id, fa, ea, armA - imA + tp, sc, false), q = H.at(F.points.beak);
    for (let t = 0.66; t <= 0.95; t += 0.01) { const e = edge(t), d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (!best || d < best.d) best = { d, H, t }; } }
  const Hb = best.H, bk = Hb.at(F.points.beak);
  // the stab: a short cut in the forearm's edge under the beak, blood running down the arm's face from it
  const cAt = t => O.lerp(sh, el, t), wn = edge(best.t);
  O.gash(C, [O.lerp(cAt(best.t - 0.05), edge(best.t - 0.05), 0.4), wn, O.lerp(cAt(best.t + 0.05), edge(best.t + 0.05), 0.2)], 7, { well: false });
  O.bloodRun(C, [O.lerp(cAt(best.t + 0.02), wn, 0.3), O.lerp(cAt(best.t + 0.03), wn, -0.4), O.lerp(cAt(best.t + 0.03), wn, -1.1)], 5.5, 3.2);
  O.drawPin(C, Hb, { clip: F.clip, lit: false });
  C._R = R; return C.svg();
};
