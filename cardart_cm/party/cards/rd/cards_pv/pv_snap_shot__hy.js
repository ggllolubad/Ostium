'use strict';
// Snap Shot. Chain: the Pursuivant (knees up) fires one-handed from the hip at point-blank: the stock clamped hard
// under his near arm (butt in the armpit, the upper arm pressing it to his ribs, the forearm along it to the trigger)
// -> the bolt -> already sunk in the chest of a foe lunging at him, its vanes standing out a hand from the muzzle ->
// his far hand has caught the foe's reaching forearm and forces it up and aside (the forearm runs through his fist).
// 3D: the foe is one bolt-length in front of the muzzle, leaning in; its reaching arm comes over the bow at his
// shoulder height. Anchors: the butt is solved onto a point just under his near armpit (preferring the elbow back by
// the butt, so the forearm lies along the stock); the far fist is solved onto the foe's measured forearm; the bolt's
// line is the measured tiller line, its entry where that line crosses the foe's outline.
// Layers: glow behind the foe -> foe -> wound and bolt -> figure (bow loosed) -> (his far fist is the rig's, over it).
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_snap_shot', { land: [690, 300] });
  P.inkDefs(C);
  const s = 0.92, base = { torso: -5, thigh_f: -8, shin_f: 6 }, o = { at: [300, 410], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_n');
  const arm = [sh[0] - 14 * s, sh[1] + 104 * s];   // the butt under the hanging upper arm, against his lower ribs
  const Q = A.aim(C, base, o, { butt: arm, deg: -3, far: false, ua: [-60, 120, 6], fa: [-160, 40, 6],
    score: (R, pose) => { const el = R.J('forearm_n'), sh2 = R.J('upperarm_n'); return Math.hypot(el[0] - (sh2[0] + 8), el[1] - (sh2[1] + 108)) * 0.3; } });   // the elbow straight down over the stock
  let B = Q.B; const u = B.dir;
  // the foe: its front edge one hand (46 px) past the muzzle on the bolt's line; it has no arm of its own: its reaching
  // arm is drawn as a limb so that its forearm runs through his far fist
  const Fh = 540, Fk = Fh / 600, M0 = hy.foe(C, 'stand', { at: [0, 612], h: Fh, measure: true });
  const e0 = A.crossings(M0.outline, B.boltTip, u)[0], fx = (B.boltTip[0] + u[0] * 46) - (B.boltTip[0] + u[0] * e0);
  const M = hy.foe(C, 'stand', { at: [fx, 612], h: Fh, measure: true });
  // his far fist: out in front of his chest toward the foe, where the foe's forearm comes in
  const hj = R0.J('head'), rf = A.reach(C, Q.pose, 'f', [hj[0] + 145 * s, hj[1] - 22 * s], o, { ua: [-180, 60, 5], fa: [-150, 20, 5] });
  const R = A.hero(C, rf.pose, o), fist = R.fist('f');
  C.glow(M.chest[0] + 30, M.chest[1] - 20, 300, '#c88a50', 0.5);
  const F = hy.foe(C, 'stand', { at: [fx, 612], h: Fh });
  const ts = A.crossings(F.outline, B.boltTip, u), entry = [B.boltTip[0] + u[0] * ts[0], B.boltTip[1] + u[1] * ts[0]];
  const L = 1.6 * 101.28 * s, tip = [entry[0] + u[0] * (L - 46), entry[1] + u[1] * (L - 46)];
  P.blood(C, [entry[0] + 8, entry[1] + 2], 12, { runs: 2, run: 50, fleck: 0 });
  A.bolt(C, tip, u, L, { w: 10, keep: [L - 48, L + 6], halo: 3, vane: '#e2d4ae' });
  R.put();
  // the foe's arm: from its front shoulder out to the elbow, the forearm running level at his face through his raised
  // fist, its hand clawing on past it toward his face; then his forearm and fist drawn again over it, closed round it
  // (his forearm comes up to it at an angle, so the two arms cross instead of lying along each other)
  const fsh = [M.shoulder[0] + 20 * Fk, M.shoulder[1] + 26 * Fk], el = [fist[0] + 92, fist[1] + 62];
  const fu = [fist[0] - el[0], fist[1] - el[1]], fl = Math.hypot(fu[0], fu[1]), wr = [fist[0] + fu[0] / fl * 34 * Fk, fist[1] + fu[1] / fl * 34 * Fk];
  A.foeArm(C, fsh, el, wr, Fk, { hand: 'open' });
  R.over(['forearm_f', 'hand_f']);
  A.log('pv_snap_shot', `d ${Q.d.toFixed(1)} reach ${rf.d.toFixed(1)} fist ${fist.map(Math.round)} entry ${entry.map(Math.round)} foeX ${Math.round(fx)}`);
  return C.svg();
};
