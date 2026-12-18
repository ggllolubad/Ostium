'use strict';
// Deep Draw. Stance CLOSE-MECH (2/2; fallback the director allowed after the seated foot-draw would not read: the rig's
// coat skirts ride on the thighs and a bow along his shins shows its prod end-on). Extreme close, the crossbow seen from
// above across the whole card; his near arm in from the bottom edge.
// Chain: the Pursuivant -> his near fist hauls the string back along the stock -> past the nut and over a row of iron
// catches (the rack: "every action is a click"), each one clicked past, into the last and deepest -> the steel prod bent
// into a deep curve, its tips swept far back toward him, creaking: pale strain lines along its belly at the bridle,
// flakes of old lacquer and dust shaken off it.
// 3D: the bow lies flat under the camera (top view), the prod broadside; the arm comes up from below the frame (his body
// is under the bottom edge, the camera above his hands).
// Anchors: xbow() frame T(a, b); the catches along the tiller's top between the nut and the deep seat; the near fist reach
// onto the string's seat; the string from the prod's tips to the MEASURED fist.
// Layers: backdrop -> shadow under the bow -> bow (no string) -> catches -> string -> arm and fist over -> creak.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_deep_draw', { land: [760, 300] });
  P.inkDefs(C);
  const k = 1.9, butt = [70, 322], nose = [990, 322], L = nose[0] - butt[0];
  C.raw(`<path d="M${butt[0] + 30},${butt[1] + 30}L${nose[0]},${nose[1] + 30}" stroke="#0a0604" stroke-width="60" opacity="0.4" stroke-linecap="round" filter="url(#fig)"/>`);
  const seatA = L * 0.34, nutA = 0.6;
  const X = A.xbow(C, butt, nose, { k, cant: 1, bend: 250, string: false, side: 1, nutAt: nutA, seed: 2 });
  // the rack: an iron plate let into the stock's top from the nut back, cut with catches; the string has ridden over
  // every one of them into the last
  const T = X.T, cA = [seatA - 6, L * nutA - 18];
  A.fbar(C, [T(cA[0] - 20, -2), T(cA[1], -2)], 22, { pal: A.PAL.iron, t: 4, dents: 2, seed: 8 });
  for (let a = cA[0]; a <= cA[1]; a += 26) { const q = (da, db) => T(a + da, db); C.raw(`<path d="M${f(q(-9, -10)[0])},${f(q(-9, -10)[1])}L${f(q(5, -10)[0])},${f(q(5, -10)[1])}L${f(q(9, 9)[0])},${f(q(9, 9)[1])}L${f(q(-9, 9)[0])},${f(q(-9, 9)[1])}Z" fill="#2a2d30" stroke="${INK}" stroke-width="1.6"/><path d="M${f(q(5, -10)[0])},${f(q(5, -10)[1])}L${f(q(9, 9)[0])},${f(q(9, 9)[1])}" stroke="#dfe4e8" stroke-width="2"/>`);
    if (a > cA[0] + 10) A.rivet(C, q(-2, 15), 3); }
  // the arm from below the frame onto the string's seat
  const seat = T(seatA, 0), s = 2.3, o = { at: [10, 1010], scale: s, hide: ['crossbow'] };
  const rn = A.reach(C, { torso: -6 }, 'n', [seat[0] - 4, seat[1] + 26], o, { ua: [-180, 180, 4], fa: [-150, 150, 4] });
  const R = A.hero(C, rn.pose, o);
  const nf = R.fist('n');
  A.xstring(C, [X.tipA, [nf[0] + 2, nf[1] - 22], X.tipB], k * 0.9);
  // the rig's elbow cop throws long points off the elbow that read as thorns here: cut away with a mask wedge on the
  // elbow's outer side (measured), the sleeve itself kept
  const el = R.J('forearm_n'), cut = [[-170, -150], [-14, -170], [16, -98], [-12, -40], [-50, -22], [-170, -56]].map(d => [el[0] + d[0], el[1] + d[1]]);
  C.def(`<mask id="nocop2" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1220" height="720"><rect x="-50" y="-50" width="1220" height="720" fill="#fff"/><path d="M${cut.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#000" filter="url(#mblur2)"/></mask><filter id="mblur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>`);
  C.raw('<g mask="url(#nocop2)">'); R.over(['upperarm_n', 'forearm_n']); C.raw('</g>'); R.over(['hand_n']);
  // the creak: strain lines along the prod's belly either side of the bridle, flakes and dust thrown off
  { let z = 3; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
    for (const [i0, i1] of [[3, 6], [8, 11]]) P.dry(C, X.prod.slice(i0, i1 + 1).map(q => [q[0] - 14, q[1]]), 3.2, '#f6f2e4', { dry: 1, body: false, op: 0.9, bristles: 3 });
    for (let i = 0; i < 16; i++) { const q = X.prod[2 + Math.floor(rnd() * 11)], p = [q[0] + 20 + rnd() * 70, q[1] + (rnd() - 0.5) * 40]; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(3 + rnd() * 4)},${f(1 + rnd() * 2)}l-${f(1 + rnd() * 3)},${f(3 + rnd() * 2)}Z" fill="#c8c0ac" stroke="#2a2620" stroke-width="0.9" opacity="0.9"/>`); }
    for (const sg of [-1, 1]) { const q = X.T(L - 16 * k, sg * 70); P.dry(C, [[q[0] + 30, q[1]], [q[0] + 60, q[1] + sg * 10]], 3, '#f0e4cc', { dry: 1, body: false, op: 0.55, bristles: 3 }); } }
  A.log('pv_deep_draw', `el ${R.J('forearm_n').map(Math.round)} rn ${rn.d.toFixed(1)} nf ${nf.map(Math.round)} seat ${seat.map(Math.round)} tips ${X.tipA.map(Math.round)} ${X.tipB.map(Math.round)}`);
  return C.svg();
};
