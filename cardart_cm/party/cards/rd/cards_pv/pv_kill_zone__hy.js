'use strict';
// Kill Zone. Stance LEVER (new): bow lowered nose-down in the far fist, near fist back on the goat's-foot lever at his
// near hip, head up on the foes. Figure-left, medium.
// Chain: the Pursuivant (left) has loosed -> one bolt went clean through foe 1 (entry hole with blood, cloth torn out at
// its back) -> and on along the same line into foe 2 standing behind it, where it is lodged (vanes out of its front,
// head out of its back) -> foe 2 crumples, dying: knees buckling, hood dropping, an arm hanging limp -> he is already
// reaching for his lever to span again (Span + Prime).
// 3D: foe 1 two strides off; foe 2 a stride behind it and to the right, deeper (darker, smaller), a clear gap. The bolt
// line is the line from foe 1's measured chest to foe 2's measured chest; the trail behind foe 1 runs back toward him.
// Anchors: near fist reach to the hip front (the lever drawn off its hook, angled up and forward from the MEASURED fist); my bow from the measured far
// fist; the bolt from crossings() of the two foe outlines.
// Layers: floor -> foe 2 -> bolt in foe 2 -> foe 1 -> blood/tear on foe 1 -> trails -> figure -> my bow -> far fist over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
hy.FOE_POSES.pv_crumple = { lean: 8, head: 46, kneel: true, squash: 0.84 };
module.exports = () => {
  const C = hy.card('pv_kill_zone', { land: [760, 250] });
  P.inkDefs(C);
  S.floorFade(C, 470, { col: '#3e3226', op: 0.85, band: 90 });
  const M1 = hy.foe(C, 'recoil', { at: [640, 604], h: 480, measure: true }), M2 = hy.foe(C, 'pv_crumple', { at: [930, 594], h: 470, back: true, measure: true });
  const p1 = [M1.chest[0] - 6, M1.chest[1] + 4], p2 = [M2.chest[0], M2.chest[1] + 44], u0 = [p2[0] - p1[0], p2[1] - p1[1]], ul = Math.hypot(u0[0], u0[1]), u = [u0[0] / ul, u0[1] / ul];
  // foe 2, the bolt lodged in it
  const F2 = hy.foe(C, 'pv_crumple', { at: [930, 594], h: 470, back: true });
  const ts2 = A.crossings(F2.outline, p1, u), e2 = [p1[0] + u[0] * ts2[0], p1[1] + u[1] * ts2[0]], x2 = [p1[0] + u[0] * ts2[ts2.length - 1], p1[1] + u[1] * ts2[ts2.length - 1]];
  const L = 1.9 * 101.28 * 0.78, tip = [e2[0] + u[0] * 44, e2[1] + u[1] * 44], dIn = Math.hypot(tip[0] - e2[0], tip[1] - e2[1]);
  // its near arm gone limp, the open hand dropped to the floor (it is going down)
  { const sh = F2.shoulder, k2 = 470 / 600; A.foeArm(C, [sh[0] + 8, sh[1] + 4], [sh[0] - 22, sh[1] + 70], [sh[0] - 34, 556], k2, { hand: 'open', back: true }); }
  A.bolt(C, tip, u, L, { w: 9, keep: [dIn - 2, L + 5], halo: 3, vane: '#e2d4ae' });
  P.blood(C, [e2[0] + 4, e2[1] + 6], 8, { runs: 1, run: 34, fleck: 0 });
  // foe 1, pierced: entry hole, the tear at its back where the bolt burst out, blood thrown along the line
  const F1 = hy.foe(C, 'recoil', { at: [640, 604], h: 480 });
  const ts1 = A.crossings(F1.outline, p1, u), q0 = [p1[0] + u[0] * ts1[0], p1[1] + u[1] * ts1[0]], q1 = [p1[0] + u[0] * ts1[ts1.length - 1], p1[1] + u[1] * ts1[ts1.length - 1]];
  P.blood(C, [q0[0] + 7, q0[1] + 2], 11, { runs: 1, run: 50, fleck: 0 });
  C.raw(`<ellipse cx="${f(q0[0] + 4)}" cy="${f(q0[1])}" rx="5" ry="8" fill="#0c0606" stroke="#5a2018" stroke-width="2"/>`);
  A.tear(C, q1, u, 30, { n: 5 });
  for (const [d, dy, r] of [[30, -9, 4.5], [56, 7, 3.6], [84, -3, 3]]) P.bloodDrop(C, [q1[0] + u[0] * d, q1[1] + u[1] * d + dy], r);
  // the line it flew: a short trail into foe 1 from his side, and a faint one across the gap into foe 2
  A.trailBack(C, [q0[0] - u[0] * 8, q0[1] - u[1] * 8], u, 150, { n: 3, spread: 7, op: 0.42 });
  A.trailBack(C, [e2[0] - u[0] * (L - dIn + 4), e2[1] - u[1] * (L - dIn + 4)], u, Math.max(20, Math.hypot(e2[0] - q1[0], e2[1] - q1[1]) - (L - dIn) - 40), { n: 2, spread: 5, op: 0.3 });
  // him: near fist to the lever, far fist low in front holding the bow
  const s = 0.78, o = { at: [250, 352], scale: s, hide: ['crossbow'] }, base = { head: -6, torso: 3 };
  const R0 = A.hero(C, base, o), pv = R0.J('pelvis'), lever = [pv[0] - 26 * s, pv[1] - 8 * s];   // the fist at the hip front, the lever just drawn off its belt hook
  const rn = A.reach(C, base, 'n', lever, o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const rf = A.reach(C, rn.pose, 'f', [pv[0] + 88 * s, pv[1] - 36 * s], o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R = A.hero(C, rf.pose, o); R.put();
  // my bow: held by the stock near its balance, nose down and forward, canted so the prod shows; just loosed
  const ff = R.fist('f'), a = 58 * Math.PI / 180, bu = [Math.cos(a), Math.sin(a)], TL = 250;
  const X = A.xbow(C, [ff[0] - bu[0] * TL * 0.2, ff[1] - bu[1] * TL * 0.2], [ff[0] + bu[0] * TL * 0.8, ff[1] + bu[1] * TL * 0.8], { k: 1.0, cant: 0.78, bend: 16, loosed: true, stir: true, seed: 7 });
  R.over(['hand_f']);
  // the goat's-foot lever just drawn from its belt hook in his near fist: handle in the fist at his hip, angled up and
  // forward, the forked double claw at its head before his chest (drawn by me: the rig's own lever is too dark to read)
  R.over(['upperarm_n', 'forearm_n']);
  { const nf = R.fist('n'), a = -35 * Math.PI / 180; A.goatLever(C, nf, [Math.cos(a), Math.sin(a)], 92, { k: 1.0 }); }
  R.over(['hand_n']);
  A.log('pv_kill_zone', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} lever ${lever.map(Math.round)} q0 ${q0.map(Math.round)} q1 ${q1.map(Math.round)} e2 ${e2.map(Math.round)} nose ${X.T(X.L).map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
