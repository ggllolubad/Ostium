'use strict';
// Bolt After Bolt. Stance LOAD (2/2; bow near level at the waist, head up on the foe; director's redirect from nose-up).
// Chain: the Pursuivant (mirrored, right) has loosed -> his first bolt strikes home in the foe's chest at the left
// (lodged to the vanes, blood thrown out, the foe jolted back, a short trail behind it) -> he has already swung the bow
// up nose-first, its butt at his belt in his near fist, and with his far fist slides the next bolt tail-first down the
// groove toward the string at the nut, eyes on the foe, not the bow (practised).
// 3D: the bow held out before his chest, nose up and forward (52 deg), turned in his hand so its prod shows at an angle
// (cant 0.7); the bolt lies in the groove (above the tiller's line, toward us).
// Anchors: near fist reach to his belt front; my bow from that fist; far fist reach onto the groove 3/4 up the tiller;
// the second bolt laid along the groove from the fist; the first bolt from crossings() of the foe outline.
// Layers: floor -> foe -> first bolt + impact -> trail -> figure (rig bow hidden) -> my bow -> second bolt -> far fist over
// -> near fist over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_bolt_after_bolt', { land: [300, 300] });
  P.inkDefs(C);
  S.floorFade(C, 460, { col: '#3e3226', op: 0.85, band: 90 });
  // the foe, struck
  const F = hy.foe(C, 'recoil', { at: [250, 604], h: 440, flip: true });
  const hp = [F.chest[0] + 6, F.chest[1] - 8], u = [-0.985, 0.17];
  const ts = A.crossings(F.outline, [hp[0] + 300, hp[1] - 300 * u[1] / u[0] * -1], u);
  const p0 = [hp[0] + 300, hp[1] + 300 * 0.17 / 0.985 * -1], tt = A.crossings(F.outline, p0, u), en = [p0[0] + u[0] * tt[0], p0[1] + u[1] * tt[0]];
  const L1 = 1.9 * 101.28 * 0.8, tip1 = [en[0] + u[0] * 52, en[1] + u[1] * 52];
  P.blood(C, [en[0] + 2, en[1] + 4], 10, { runs: 1, run: 44, fleck: 0 });
  A.bolt(C, tip1, u, L1, { w: 10, keep: [50, L1 + 5], halo: 3, vane: '#e2d4ae' });
  // the impact: blood thrown back out along the line, a few short dry strokes of the jolt round the hole
  for (const [d, dy, r] of [[22, -12, 4.2], [40, 8, 3.4], [60, -4, 2.8], [30, 18, 2.4]]) P.bloodDrop(C, [en[0] - u[0] * d, en[1] - u[1] * d + dy], r);
  for (let i = 0; i < 3; i++) { const a = -1.4 + i * 0.7 + Math.PI, r0 = 24, r1 = 38 + (i % 2) * 10; P.dry(C, [[en[0] + Math.cos(a) * r0, en[1] + Math.sin(a) * r0], [en[0] + Math.cos(a) * r1, en[1] + Math.sin(a) * r1]], 3, '#f0e4cc', { dry: 1, body: false, op: 0.7, bristles: 2 }); }
  A.trailBack(C, [en[0] - u[0] * (L1 - 50), en[1] - u[1] * (L1 - 50)], u, 170, { n: 4, spread: 8, op: 0.45 });
  // him: the bow near level at his waist, nose toward the foe and a touch down, its top face (the groove) turned a little
  // up toward us; near fist on the butt at his hip, far fingers pressing the second bolt home in the groove
  const s = 0.8, o = { at: [850, 352], scale: s, mirror: true, hide: ['crossbow'] }, base = { head: -12 };
  const R0 = A.hero(C, base, o), pv = R0.J('pelvis');
  const rn = A.reach(C, base, 'n', [pv[0] - 20 * s, pv[1] - 40 * s], o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R1 = A.hero(C, rn.pose, o), nf = R1.fist('n'), a = (180 + 7) * Math.PI / 180, bu = [Math.cos(a), Math.sin(a)], TL = 250;
  const butt = [nf[0] - bu[0] * 50, nf[1] - bu[1] * 50], nose = [butt[0] + bu[0] * TL, butt[1] + bu[1] * TL];
  const bn = [-bu[1], bu[0]];   // across the tiller, toward the top of the card (the groove side, seen from a little above)
  const G = (t, b = 0) => [butt[0] + bu[0] * TL * t + bn[0] * b, butt[1] + bu[1] * TL * t + bn[1] * b];
  const rf = A.reach(C, rn.pose, 'f', G(0.76, 18), o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R = A.hero(C, rf.pose, o); R.put();
  const X = A.xbow(C, butt, nose, { k: 1.04, cant: 0.5, bend: 34, side: -1, seed: 11 });
  // the second bolt lying in the groove: its nock against the string at the nut, its iron head out past the prod;
  // pale vanes and a lit shaft so it stands off the dark tiller
  const L2 = 1.9 * 101.28 * 0.8, nock = G(0.6, 16), front = G(1.02, 6), d2 = [front[0] - nock[0], front[1] - nock[1]], l2 = Math.hypot(d2[0], d2[1]), b2 = [d2[0] / l2, d2[1] / l2], tip2 = [nock[0] + b2[0] * L2, nock[1] + b2[1] * L2];
  // (its nock end still a finger's width above the groove: being pressed down into it under his fingers)
  A.bolt(C, tip2, b2, L2, { w: 10, halo: 4, vane: '#f0e4c4', shaft: '#d0a86c' });
  R.over(['hand_f']); R.over(['hand_n']);
  A.log('pv_bolt_after_bolt', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} en ${en.map(Math.round)} nose ${nose.map(Math.round)} ff ${R.fist('f').map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
