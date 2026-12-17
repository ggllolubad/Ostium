'use strict';
// Long Blade. Chain: the foe already bleeds from earlier cuts -> the duelist's rapier, all its long blade, comes up in a
// rising cut (its path swept in behind it) -> it lays one long gash open across the foe's body, from hip to shoulder,
// blood starting from the whole length of it (Bleed 2) -> so cut, the foe reels back with its guard thrown wide,
// its cleaver flung up and away from its body (Vulnerable once it bleeds enough). He has turned through the cut, his
// feet crossed.
// Anchor: the arc his point swept (rig shoulder and tip). The foe is placed FROM the arc; the gash is the part of the
// arc inside the foe's drawn outline (D.foePoly), the old cuts sit on the body by D.onFoe.
// Layers: foe, old cuts, the path, the gash and its blood, hero.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f, poly } = K;
module.exports = () => {
  const C = hy.card('du_deep_cut', { land: [740, 300] });
  const pose = { torso: 10, head: -14, upperarm_n: -82, forearm_n: -8, hand_n: 10, upperarm_f: -60, forearm_f: -60, thigh_n: 10, shin_n: 30, thigh_f: -30, shin_f: 60, cape: -64 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [300, 472], scale: 1.04, hand: 'hand_n' });
  const sh = R.J('upperarm_n'), tip = R.tip('rapier'), rr = Math.hypot(tip[0] - sh[0], tip[1] - sh[1]) - 20, a1 = Math.atan2(tip[1] - sh[1], tip[0] - sh[0]);
  // the foe, its guard thrown open, set where the arc of the cut crosses its body
  // (placed FROM the arc: its body stands across the arc, so the point's path runs through it from near hip to far
  // shoulder; its cleaver arm is flung low and wide, clear of both blades)
  const fx = sh[0] + rr - 58, F = hy.foe(C, 'rebound', { at: [fx, 612], h: 480, F: [[-128, -372], [-212, -300]] }), FP = D.foePoly(F);
  P.ground(C, 310, 200); P.ground(C, fx + 24, 150);
  // the old cuts, already bleeding
  for (const [dy, t, a, L] of [[150, 0.8, 24, 34], [60, 0.78, -36, 30]]) { const c = D.onFoe(F, F.chest[1] + dy, t), v = [Math.cos(a * Math.PI / 180) * L / 2, Math.sin(a * Math.PI / 180) * L / 2];
    D.gash(C, [[c[0] - v[0], c[1] - v[1]], c, [c[0] + v[0], c[1] + v[1]]], 7, { well: false }); const lo = v[1] > 0 ? [c[0] + v[0], c[1] + v[1]] : [c[0] - v[0], c[1] - v[1]]; D.bloodRun(C, [[lo[0], lo[1] + 2], [lo[0] + 1, lo[1] + 34]], 6, 4); }
  // the cut's path: the arc the point swept, from low in front of him up through the foe to where it is now
  const arc = []; for (let i = 0; i <= 60; i++) { const a = a1 + 1.75 * (1 - i / 60); arc.push([sh[0] + Math.cos(a) * rr, sh[1] + Math.sin(a) * rr]); }
  const inF = arc.filter(q => D.inside(q, FP)).slice(2, -2).reverse().filter((_, i) => i % 3 === 0);   // the part of the path inside its drawn body
  P.dry(C, arc.slice(0).reverse().map((q, i) => q), 26, C.pal[3], { dry: 0.9, op: 0.35, bristles: 7, profile: t => 0.2 + 0.8 * t });
  // the new gash where the arc crossed it, and blood starting from its length
  if (inF.length > 1) { D.gash(C, inF, 14, { well: false }); for (let i = 1; i < inF.length - 1; i += 2) { const q = inF[i]; D.bloodRun(C, [[q[0], q[1] + 5], [q[0] + 1, q[1] + 26 + 18 * (i % 3)]], 7, 4.5); }
    const e = inF[inF.length - 1]; for (const [dx, dy, r] of [[-30, -20, 5], [-50, 0, 4], [-20, -44, 4]]) P.bloodDrop(C, [e[0] + dx, e[1] + dy], r); }
  K.lit(C, () => R.draw());
  return C.svg();
};
