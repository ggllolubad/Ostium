'use strict';
// Late Blow. Chain: a foe stands with its cleaver up, facing away, held there: a cord wound round its raised forearm
// runs taut down to an iron stake in the floor (it was Delayed and is still waiting to swing) -> the Oracle comes up
// behind it and brings a hammer down on the back of its hood -> the blow lands where it cannot turn to meet it (Deal 4,
// 8 when it was Delayed).
// Anchor: the back of the foe's hood (measured off its drawn outline at eye height). Her far fist is solved so that
// the hammer, lying in the fist square to her forearm (R.gripAxis) at its traced grip, puts its traced striking face
// on that point. The cord's turns cross the foe's own forearm edge to edge (coilFoe) and its other end is tied to the
// stake's ring; the stake stands on the floor line with its shadow.
// Layers: stake + its cord -> foe -> turns on the forearm -> the Oracle -> the hammer's wake -> the hammer -> her fist
// again over the haft -> the impact on the hood.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_late_blow', { land: [700, 230] }); P.inkDefs(C);
  const id = 'or_late_blow', F = O.feats(id), CORD = { col: '#c09a5c', dark: '#5a3c1a', lite: '#f2dcaa' };
  const floor = 604;
  // the foe, facing away from her (to the left), arm up and held
  const Fo = hy.foe(C, 'raise', { at: [470, 612], h: 468, F: [[-128, -452], [-186, -618]], measure: true }), A = O.foeArm(Fo);
  // the stake: in the floor to the foe's left; the cord from its ring to the lower edge of the turn nearest the wrist
  const stk = [196, floor + 2], ring = O.stake(C, stk, -14);
  P.ground(C, 470, 120, 606, 0.45);
  hy.foe(C, 'raise', { at: [470, 612], h: 468, F: [[-128, -452], [-186, -618]] });
  // where the hammer lands: the back of the hood, at eye height, on its drawn outline
  const yh = Fo.head[1] + 4, sp = O.spanAt(O.foePoly(Fo), yh), target = [sp[1] - 3, yh];
  const o = { at: [900, 388], scale: 1.0, hide: ['hourglass', 'robe_front'], hand: 'hand_f', mirror: true }, base = { torso: 14, head: 8, hand_f: -10, upperarm_n: 34, forearm_n: 74, hand_n: 0 };
  const gI = F.points.grip, fI = F.points.face, Lc = 200, sc = Lc / Math.hypot(fI[0] - gI[0], fI[1] - gI[1]);
  // the fist is solved so the hammer's face, Lc along the grip axis from it, lands on the target
  const headOf = R => { const q = R.fist('f'), ax = R.gripAxis('f'); return [q[0] + ax[0] * Lc, q[1] + ax[1] * Lc]; };
  const b = O.reach(C, base, 'f', target, o, { ua: [-150, 40], fa: [-140, 6], score: (R) => { const h = headOf(R), q = R.fist('f'); return Math.hypot(h[0] - target[0], h[1] - target[1]) * 1.5 - Math.hypot(q[0] - target[0], q[1] - target[1]); } });
  // what the search leaves over is taken up by where she stands: the whole figure is moved by it, so the face lands
  const R0 = O.hero(C, b.pose, o), f0 = headOf(R0), o2 = Object.assign({}, o, { at: [o.at[0] + target[0] - f0[0], o.at[1] + target[1] - f0[1]] });
  // her near arm (it cannot reach up to the haft) hangs back at her side, the hand open-low behind the swing
  const R = O.hero(C, Object.assign({}, b.pose, { upperarm_n: 34, forearm_n: 74, hand_n: 0 }), o2), fist = R.fist('f'), ax = R.gripAxis('f'), face = headOf(R);
  // the hammer's placement: grip in the fist, face on the end of the axis; which side the head's peen turns to is set
  // by flipping the cut-out so the peen trails back over her shoulder (the face leads)
  const Hm = O.along(id, gI, fI, fist, Math.atan2(ax[1], ax[0]) * 180 / Math.PI, Lc, false);
  // the turns of cord on its forearm, the cord from the stake's ring arriving at the lower edge
  O.coilFoe(C, A, { turns: 3, t0: 0.32, t1: 0.68, w: 6, inn: [ring, O.lerp(ring, A.bot(0.68, 1.1), 0.5)], out: [], col: CORD });
  S.knot(C, ring, 7, 30, CORD);
  P.ground(C, o2.at[0], 140, 662, 0.4);
  R.put();
  // the wake of the head: back along the arc it has swung down, round her shoulder
  const sh = R.J('upperarm_f'), r0 = Math.hypot(face[0] - sh[0], face[1] - sh[1]), a0 = Math.atan2(face[1] - sh[1], face[0] - sh[0]), trk = [];
  for (let k = 0; k <= 8; k++) { const a = a0 + k * 0.09; trk.push([sh[0] + Math.cos(a) * r0, sh[1] + Math.sin(a) * r0]); }
  O.wake(C, trk, 64, '#cfc6c0', { lines: 4, op: 0.4, lite: '#f4ecdc' });
  O.drawPin(C, Hm);
  R.over(['hand_f']);
  // the blow on the hood: a cut where the face bit, light and short dry strokes thrown off the hood away from it
  C.glow(target[0], target[1], 70, '#f4dcae', 0.5);
  { const out = O.norm([face[0] - target[0], face[1] - target[1]]);
    for (const [deg, L, w] of [[40, 40, 4.2], [76, 30, 3.4], [-42, 46, 4.4], [-78, 28, 3.2]]) { const t = deg * Math.PI / 180, d = [out[0] * Math.cos(t) - out[1] * Math.sin(t), out[0] * Math.sin(t) + out[1] * Math.cos(t)], s0 = [target[0] + d[0] * 14, target[1] + d[1] * 14];
      P.dry(C, [s0, [s0[0] + d[0] * L * 0.5, s0[1] + d[1] * L * 0.5], [s0[0] + d[0] * L, s0[1] + d[1] * L]], w, '#f4e6c8', { dry: 0.5, body: true, op: 0.95, bristles: 2 }); } }
  C._R = R; return C.svg();
};
