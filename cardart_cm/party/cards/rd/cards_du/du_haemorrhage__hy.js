'use strict';
// Haemorrhage. Chain: the duelist steps back, drawing his rapier's point out of the foe's side -> the wound it leaves
// lets go: blood gushes out of it in a heavy stream, out from the body and down (Bleed, then doubled) -> it falls into
// the wooden bucket (the card's own) standing on the floor under it, which is already brimming and spilling over its
// lip and down its staves to a pool at its foot.
// Anchor: the rapier's point (rig tip). The foe's own front edge is set just beyond it (D.foeEdgeAt), the wound is on
// that edge, and the bucket is placed FROM the wound: its traced mouth (trace/du_haemorrhage.json: water ellipse)
// lies under where the stream falls. The blood in it fills the traced ellipse; the spill starts on the ellipse's
// near rim and runs down along the bucket's own lean (its traced hoops give the axis).
// Layers: foe, floor shadows, bucket, blood face, stream and its landing, spill runs, floor pool, hero.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_haemorrhage', { land: [700, 400] });
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  const pose = { torso: -14, head: 12, upperarm_n: 2, forearm_n: -12, hand_n: -4, upperarm_f: -70, forearm_f: -80, thigh_n: -30, shin_n: 4, thigh_f: 20, shin_f: 54, cape: -10 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [250, 456], scale: 1.0, hide: ['dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const tip = R.tip('rapier');
  const F = D.foeEdgeAt(C, 'recoil', tip[0] + 20, tip[1] + 4, { h: 470 }), wound = D.onFoe(F, tip[1] + 4, 0.05);
  P.ground(C, 260, 180); P.ground(C, F.outline[0][0] + 100, 160);
  // the bucket: its foot on the floor, the middle of its mouth under the fall of the stream
  const id = 'du_haemorrhage', T = D.feats(id), bh = 176, s = bh / T.h, floor = 600;
  const body = T.regions.body, yb = Math.max(...body.map(q => q[1])), low = body.filter(q => q[1] > yb - 60), footI = [low.reduce((t, q) => t + q[0], 0) / low.length, yb];
  const wI = T.regions.water, wcI = [wI.reduce((t, q) => t + q[0], 0) / wI.length, wI.reduce((t, q) => t + q[1], 0) / wI.length];
  const at = [wound[0] - 52 - (wcI[0] - footI[0]) * s, floor], pt = q => P.pinAt(footI, at, 0, s, q);
  P.ground(C, at[0], 100, 600, 0.5);
  // (clipped to the bucket's traced body: the cut-out's handle is cut off short above it and reads as two posts)
  K.lit(C, () => D.pinClip(C, id, footI, at, 0, s, body));
  const face = wI.map(pt), into = pt(wcI);
  D.bloodFace(C, face);
  // the gush: out from the wound, away from the body, then down into the bucket
  D.pour(C, [[wound[0] + 2, wound[1]], [wound[0] - 20, wound[1] + 4], [into[0] + 8, wound[1] + (into[1] - wound[1]) * 0.45], [into[0] + 1, into[1] - 20], [into[0], into[1] - 2]], 19, 9, { brk: 0.9, drops: 2 });
  P.blood(C, [wound[0] + 3, wound[1] + 1], 8, { runs: 1, run: 34, fleck: 2 });
  D.landing(C, into, { w: 26 });
  // the spill: over the near lip at two places, down the staves along the bucket's lean, to the floor
  const b0 = T.bands[0].top, bd = D.norm([b0[b0.length - 1][0] - b0[0][0], b0[b0.length - 1][1] - b0[0][1]]), ax = [-bd[1], bd[0]], near = S.chainOf(face, 'near');
  const runAt = (t, len, w) => { const p = near[Math.round(t * (near.length - 1))]; return D.bloodRun(C, [[p[0], p[1] - 2], [p[0] + ax[0] * 8, p[1] + 9], [p[0] + ax[0] * len * 0.5, p[1] + ax[1] * len * 0.5], [p[0] + ax[0] * len, p[1] + ax[1] * len]], w, w * 0.6); };
  runAt(0.22, bh * 0.62, 9); runAt(0.48, bh * 0.36, 7); runAt(0.74, bh * 0.5, 8);
  D.pool(C, [at[0] - bh * 0.34, floor + 4], 30, 6);
  K.lit(C, () => R.draw());
  // the point withdrawn: a streak along the blade back toward him, a last drop off the point
  P.dry(C, [[tip[0] + 16, tip[1] + 2], [tip[0] - 50, tip[1] - 6]], 6, C.pal[3], { dry: 1, op: 0.45, bristles: 3, body: false });
  P.bloodDrop(C, [tip[0] - 2, tip[1] + 16], 3.6);
  return C.svg();
};
