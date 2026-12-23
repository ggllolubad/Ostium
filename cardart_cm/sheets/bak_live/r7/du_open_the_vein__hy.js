'use strict';
// Open the Vein. Chain: a foe reaches out with its arm -> the duelist lunges in under it and draws the edge of his
// short blade (the card's own) along the underside of its forearm, the blade still against the arm at the end of the
// stroke (the stroke brushed in along the arm) -> the vein is opened: a long wet cut along the forearm, blood pouring
// from the whole length of it in runs and falling drops to the floor (Bleed 4). No blow lands: the cut does the work.
// Anchor: the blade's edge (from his fist along the hand's axis). The foe is placed FROM it: the measured under edge of
// its forearm (D.foeArm) lies on the edge. Layers: foe, stroke, blade, hero, slit, runs, thread, floor pool.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_open_the_vein', { land: [700, 300] });
  const pose = { torso: 26, head: -18, thigh_n: -60, shin_n: 66, thigh_f: 38, shin_f: 0, upperarm_n: -54, forearm_n: -4, hand_n: -14, upperarm_f: -40, forearm_f: -150, cape: -40 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [300, 470], scale: 1.04, hide: ['rapier'], hand: 'hand_n' });
  const G = D.grip(R), L = 270, gI = [702, 42], tI = [15, 895], kc = 0.66;
  const cont = [G.g[0] + G.u[0] * L * kc, G.g[1] + G.u[1] * L * kc - 8];
  // the foe, put so the underside of its forearm, near the wrist, lies on the blade's edge
  const under = m => D.foeArm(m).bot(0.75, 0.92);   // a point on the forearm's drawn under edge, three quarters of the way to the wrist
  const F = D.foeTo(C, 'reach', under, cont);
  P.ground(C, 310, 200); P.ground(C, F.outline[0][0] + 90, 150);
  // the stroke: brushed along the forearm's underside from the elbow end to where the edge rests now
  const e = F.elbow, h = F.hand, fu = D.norm([h[0] - e[0], h[1] - e[1]]), fn = [-fu[1], fu[0]], dn = fn[1] > 0 ? fn : [-fn[0], -fn[1]];
  const along = (t, off) => [e[0] + (h[0] - e[0]) * t + dn[0] * off, e[1] + (h[1] - e[1]) * t + dn[1] * off];
  P.dry(C, [along(-0.2, 20), along(0.2, 18), along(0.55, 16), along(0.72, 14)], 12, C.pal[3], { dry: 1, op: 0.45, bristles: 4, body: false, profile: t => 0.3 + 0.7 * t });
  K.lit(C, () => { D.hold(C, R, 'n', 'du_open_the_vein', gI, tI, L); R.draw(); });
  // the opened vein: a wet slit along the forearm's underside, blood pouring from its length
  const s0 = along(0.18, 11), s1 = along(0.78, 11);
  C.raw(`<path d="M${f(s0[0])},${f(s0[1])}Q${f((s0[0] + s1[0]) / 2)},${f((s0[1] + s1[1]) / 2 - 5)} ${f(s1[0])},${f(s1[1])}Q${f((s0[0] + s1[0]) / 2)},${f((s0[1] + s1[1]) / 2 + 7)} ${f(s0[0])},${f(s0[1])}Z" fill="#8e140c" stroke="#240302" stroke-width="2"/><path d="M${f(s0[0] + 6)},${f(s0[1])}L${f(s1[0] - 6)},${f(s1[1])}" stroke="#d8402a" stroke-width="2" opacity="0.8"/>`);
  // runs of uneven length off the cut, and from its middle one unbroken thread of blood falling to a pool on the floor
  for (const [t, run, dx] of [[0.26, 44, -3], [0.62, 70, 4], [0.74, 30, 1]]) { const q = along(t, 13); D.bloodRun(C, [q, [q[0] + dx * 0.4, q[1] + run * 0.5], [q[0] + dx, q[1] + run]], 7, 4.5); }
  const m = along(0.45, 14), pool = [m[0] - 4, 600];
  D.pour(C, [m, [m[0] + 1, m[1] + 40], [m[0] - 3, (m[1] + pool[1]) / 2], [pool[0] + 2, pool[1] - 40], [pool[0], pool[1] - 6]], 9, 4, { drops: 3 });
  D.pool(C, [pool[0], 598], 44, 8);   // lying flat on the floor
  D.landing(C, [pool[0], 596], { w: 18 });
  for (const [dx, y, r] of [[22, 430, 5], [-20, 500, 4.5], [16, 548, 4]]) P.bloodDrop(C, [m[0] + dx, y], r);
  return C.svg();
};
