'use strict';
// Stutter. Chain: the Oracle thrusts her hand bell low at a foe and snaps it -> its toll will not come out whole: the
// one void note leaves the bell's mouth (traced) three times over, each piece shorter and thinner than the last
// (Echo: it sounds again) -> the last of it opens on the foe's chest as Void, and the foe starts back.
// Anchor: her fist (rig): the bell's handle lies in it by the traced grip, its axis aimed from the fist through the
// traced middle of its mouth at the foe. The broken note runs on that same axis from the mouth to the foe's own drawn
// front edge; the foe is placed FROM the end of that line.
// Layers: foe -> the broken note -> the bell (and the two places it has just been, shaken) -> the Oracle (fist over
// the handle) -> the void opening on the foe.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_stutter', { land: [330, 320] }); P.inkDefs(C);
  const id = 'or_stutter', F = O.feats(id), G = F.points;
  const o = { at: [860, 338], scale: 1.0, mirror: true, hide: ['hourglass', 'upperarm_f', 'forearm_f', 'hand_f', 'robe_front'] }, pose = { torso: 15, head: 4, upperarm_n: 10, forearm_n: 84, hand_n: -38 };
  const R = O.hero(C, pose, o), fist = R.fist('n'), ax = R.gripAxis('n');
  // the bell's axis: the grip's own line turned by the wrist toward the foe
  const aim = Math.atan2(ax[1], ax[0]) * 180 / Math.PI - 38, Lg = Math.hypot(G.mouthDark[0] - G.grip[0], G.mouthDark[1] - G.grip[1]);
  const H = O.along(id, G.grip, G.mouthDark, fist, aim, Lg * 0.24), mouth = H.at(G.mouthDark), u = [Math.cos(aim * Math.PI / 180), Math.sin(aim * Math.PI / 180)];
  const reachL = 300, end = [mouth[0] + u[0] * reachL, mouth[1] + u[1] * reachL];
  // the foe faces her (flipped): its front is its right edge; measured from its own outline, then set so that edge
  // stands just short of the note's end
  const fo = { h: 470, flip: true }, m = hy.foe(C, 'recoil', Object.assign({ at: [0, 612], measure: true }, fo)), sp = O.spanAt(O.foePoly(m), end[1]);
  const Fo = hy.foe(C, 'recoil', Object.assign({ at: [end[0] + 22 - sp[1], 612] }, fo));
  P.ground(C, end[0] - 60, 120, 606, 0.45);
  P.ground(C, 860, 150, 640, 0.4);
  // the note, broken: three rifts on one line, each shorter and thinner
  for (const [t0, t1, w] of [[0.06, 0.38, 30], [0.48, 0.7, 21], [0.8, 0.93, 13]]) { const a = O.lerp(mouth, end, t0), b = O.lerp(mouth, end, t1), m = O.lerp(a, b, 0.5); C.efStroke('void', [a, [m[0], m[1] - 5], b], w); }
  for (const [da, op] of [[9, 0.16], [-7, 0.28]]) O.pin(C, id, H.ip, H.cp, H.a + da, H.s, { op, filter: null, lit: false });
  O.drawPin(C, H);
  R.put();
  C.ef('void', [end[0] - 6, end[1]], 46, u);
  C._R = R; return C.svg();
};
