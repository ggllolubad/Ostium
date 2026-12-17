'use strict';
// Silvered Shield (backed_with_silver). Chain: the Hexweaver braces behind a kite shield whose face she has backed with
// silver -> silver thorns stand out all round its rim -> a foe's cleaver comes down on the shield and stops, and the
// foe's wrist is torn on the thorns ("A mirror is only glass until you back it.").
// Anchor: the shield's traced face and rim (trace/hx__backed_with_silver.json). The silver is laid inside the traced
// face, the boss on its traced centre, the thorns along the traced rim line pointing out of it; the foe is placed so
// that its blade lands on the rim's upper right (fitted so its feet stay on the floor); her far fist is solved onto the shield's left rim.
// Layers: hero -> shield -> silver face and boss -> thorns -> her far fist on the rim -> foe -> steel cleaver -> the
// glint at the bite.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('backed_with_silver', { land: [620, 220] }); P.inkDefs(C);
  const SH = X.feats('backed_with_silver'), ss = 0.37, sa = -10;
  const sp = X.pinPlan('backed_with_silver', SH.points.c, [575, 372], sa, ss);
  const face = X.region(sp, 'face'), rim = X.region(sp, 'rim'), out = X.region(sp, 'out');
  // the rim point the blade lands on: the rim's highest point right of the centre
  const tr = rim.filter(q => q[1] < sp.cp[1] - 50 && q[1] > sp.cp[1] - 110).sort((p, q) => q[0] - p[0])[0];
  // her: braced behind it, knees bent, leaning into it; far fist on the shield's left rim
  const lr = rim.filter(q => Math.abs(q[1] - (sp.cp[1] - 30)) < 40).sort((p, q) => p[0] - q[0])[0];
  const sc = 1.1, o = { at: [285, 400], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: 14, head: -18, thigh_n: -40, shin_n: 44, thigh_f: 26, shin_f: 10 };
  const far = X.reach(base, o, 'f', [lr[0] + 6, lr[1]], { sh: [-80, 220], el: [-130, 120], step: 3 });
  const near = X.reach(far.pose, o, 'n', [sp.cp[0] - 20, sp.cp[1] + 20], { sh: [-160, 60], el: [-120, 120], step: 3 }), pose = near.pose;
  X.draw(C, pose, o);
  sp.put(C);
  X.silverFace(C, face, sp.cp, 42);
  // the foe: hacking down from the right, its blade on the top right of the rim
  const Fo = hy.foeAt(C, 'hack', 'blade', [tr[0] + 4, tr[1] + 10], { h: 500, fit: true, feet: 612 });
  const fu = X.norm([Fo.hand[0] - Fo.elbow[0], Fo.hand[1] - Fo.elbow[1]]), cl = X.steelCleaver(C, Fo.hand, fu, 1, Fo.s * 1.1);
  const th = X.thorns(C, rim, 48, 30);
  X.draw(C, pose, o, { only: ['hand_f'] });
  // the blow stopped dead on the rim: a hard glint where steel meets silver
  X.glint(C, cl.bite, 46, -30);
  if (process.env.HXDBG) console.warn('  HY backed_with_silver: far ' + far.d.toFixed(1) + ' near ' + near.d.toFixed(1) + ' tr ' + tr.map(Math.round) + ' bite ' + cl.bite.map(Math.round) + ' lr ' + lr.map(Math.round));
  return C.svg();
};
