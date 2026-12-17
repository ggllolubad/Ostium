'use strict';
// Blood Pact. Chain: the Hexweaver holds her bare forearm out over the bleeding bowl -> with her other fist she has
// driven the iron pin up into the soft underside of that arm and drawn it along -> the cut lies open along the arm's
// under edge and her blood runs down the pin, over the knuckles that hold it, and falls -> into the old dark blood in
// the bowl, whose bandage lies unwound across the rim: the pact is paid in her own blood (Lose 1 HP; Hex; stress shed).
// Anchor: her near forearm (measured from the rig: X.forearm). The pin's point is put ON the forearm's real under edge
// (the far fist is solved to a pin's length below it and turned so the pin runs to that point); the cut and the runs
// follow that edge and the pin; the bowl is placed FROM the drip point under the far fist: the middle of its traced
// pool (trace/hx__bloodletting.json) lies straight below it.
// Layers: ground shadow -> hero (far fist and pin behind the near arm) -> bowl -> cut -> runs -> falling drops.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bloodletting', { land: [690, 330] }); P.inkDefs(C);
  const sc = 1.45, o = { at: [352, 428], scale: sc, rot: 0, hide: ['poppet'] };
  const base = { torso: 20, head: -8 };
  const near = X.reach(base, o, 'n', [690, 246], { sh: [-120, 20], el: [-40, 80] });
  const A = X.forearm(X.probe(near.pose, o), 'n'), tw = 0.5, W = A.bot(tw, 1);   // W: where the pin's point stands in the arm
  // the far fist: a pin's length below W (the rig's pin runs 74 units from the fist to its point), then turned onto it
  const pd = X.norm([0.16, -1]), Lp = 74 * sc - 30, far = X.reach(near.pose, o, 'f', [W[0] - pd[0] * Lp, W[1] - pd[1] * Lp], { sh: [110, 200], el: [-260, -150] });
  const Rp = X.probe(far.pose, o), t0 = Rp.tip('pin'), h0 = X.fist(Rp, 'f');
  const pose = Object.assign({}, far.pose, { hand_f: X.deg([W[0] - h0[0], W[1] - h0[1]]) - X.deg([t0[0] - h0[0], t0[1] - h0[1]]) });
  const R0 = X.probe(pose, o), tip = R0.tip('pin'), hf = X.fist(R0, 'f'), dn = X.norm([hf[0] - tip[0], hf[1] - tip[1]]);
  // the bowl, from the drip point: the underside of the far fist
  const drip = [hf[0] + 2, hf[1] + 21 * sc];
  const id = 'bloodletting', T = X.feats(id), pc0 = X.centroid(T.regions.pool), Pc = [drip[0] + 2, 514];
  const bw = X.pinPlan(id, pc0, Pc, 0, 0.232);
  P.ground(C, bw.pl.at[0], 190, bw.pl.at[1] + bw.pl.h * 0.42, 0.5);
  X.draw(C, pose, o);
  bw.put(C);
  // the cut: along the arm's under edge, from where the pin went in to where it now stands
  X.gash(C, [A.bot(tw - 0.3, 0.86), A.bot(tw - 0.14, 0.94), A.bot(tw + 0.02, 0.9)], 6.5 * sc);
  // blood: down the pin from the wound, over the fist, off its underside; a second run straight off the arm
  X.bloodRun(C, [[W[0], W[1] - 1], [W[0] + dn[0] * 16, W[1] + dn[1] * 16], [W[0] + dn[0] * 34, W[1] + dn[1] * 34]], 6.4, 4, { bead: true });
  X.bloodRun(C, [[hf[0] + 6, hf[1] - 15 * sc], [hf[0] + 9, hf[1] - 2], [hf[0] + 4, hf[1] + 13 * sc], [drip[0], drip[1] + 4]], 6.5, 5.5);
  const q0 = A.bot(tw - 0.24, 0.9); X.bloodRun(C, [q0, [q0[0] + 1, q0[1] + 12], [q0[0], q0[1] + 22]], 5, 3.6);
  const pool = X.region(bw, 'poolE'), land = [drip[0], Pc[1] - 2], n = 2;
  for (let k = 0; k < n; k++) P.bloodDrop(C, [drip[0] + (k % 2 ? 1.5 : -1.5), drip[1] + 34 + k * (land[1] - 22 - drip[1] - 34) / Math.max(1, n - 1)], 6.6 - k * 0.9);
  P.bloodDrop(C, [q0[0], q0[1] + 78], 4.2);
  // where the drops land in the pool: rings on the pool's own outline, fresh red in the old dark blood
  const pe = X.centroid(pool), ring = k => pool.map(q => [land[0] + (q[0] - pe[0]) * k, land[1] + (q[1] - pe[1]) * k]);
  C.raw(`<path d="${X.D(ring(0.26), true)}" fill="none" stroke="#a03428" stroke-width="2" opacity="0.7"/><path d="${X.D(ring(0.14), true)}" fill="none" stroke="#c8584a" stroke-width="1.6" opacity="0.8"/>`);
  C.g(`translate(${f(land[0])},${f(land[1])}) scale(1,0.5)`, C2 => P.blood(C2, [0, 0], 12, { runs: 0, fleck: 0 }));
  for (const [dx, dy, r] of [[-25, -14, 3], [23, -10, 2.2], [8, -22, 1.7]]) C.raw(`<circle cx="${f(land[0] + dx)}" cy="${f(land[1] + dy)}" r="${r}" fill="#7a0e08" stroke="#240302" stroke-width="0.9"/><circle cx="${f(land[0] + dx - r * 0.3)}" cy="${f(land[1] + dy - r * 0.3)}" r="${f(r * 0.3)}" fill="#f4d8d0" opacity="0.8"/>`);
  if (process.env.HXDBG) console.warn('  HY bloodletting: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'W', W.map(Math.round), 'tip', tip.map(Math.round), 'fist', hf.map(Math.round)].join(' '));
  return C.svg();
};
