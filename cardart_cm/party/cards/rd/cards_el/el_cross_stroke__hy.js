'use strict';
// Dividers. Lunging in, the far arm driven down and forward, the near arm hanging.
// Chain: the elementalist drives his dividers into the staggering foe's breast, his fist on their head -> one point
// stands in a stroke of fire ink and the other in a stroke of frost ink -> shaken by the blow, the two inks have run
// together between the points -> where they meet the cold cracks the hot: a white flash, crazed cracks through the
// inks, steam boiling off (Conjoin: Thermal Shock; Deal 2).
// Anchor: his far fist. The dividers' head is in it and their legs run on along the fist's own axis; the foe is placed
// FROM the points' midpoint (EL.foeOn); each ink stroke passes through the point that stands in it and is clipped to
// the foe's cloak.
// Layers: foe; the two inks and their run-together (inside the foe); hero; dividers; his fist over their head; the
// punched holes, the flash, cracks (inside the foe) and steam.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_cross_stroke', C = hy.card(id, { land: [700, 330], course: 'fire' });
  P.inkDefs(C);
  const base = Object.assign({ torso: 20, head: -8, upperarm_f: -98, forearm_f: 2, thigh_n: -44, shin_n: 52, thigh_f: 34, shin_f: 8 }, EL.HANG);
  const sc = 1.3, at = [200, 592], o = { hide: ['sign', 'book'], hand: 'hand_f' }, pose = EL.aimFar(C, base, at, sc, -164, o, 0);
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), ax = R.gripAxis(0), d = [-ax[0], -ax[1]];
  // the dividers from the fist: head (image 96,70) in the grip, the points' midpoint out along the fist's axis
  const gI = [96, 70], A = [42, 1040], B = [447, 1000], mI = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], s = 0.25, L = Math.hypot(mI[0] - gI[0], mI[1] - gI[1]) * s, ang = Math.atan2(d[1], d[0]) * 180 / Math.PI;
  const a = ang - Math.atan2(mI[1] - gI[1], mI[0] - gI[0]) * 180 / Math.PI, toC = q => P.pinAt(gI, g, a, s, q), pL = toC(A), pR = toC(B), c = toC(mI);
  const F = EL.foeOn(C, 'recoil', c, 0.5, { h: 500 });
  // the two inks, each through its own point, and their run-together between the points
  EL.inFoe(C, F, () => {
    EL.glow(C, pL, 70, 'fire', 0.6); EL.glow(C, pR, 70, 'frost', 0.5);
    EL.inkStroke(C, [[pL[0] + 16, pL[1] - 74], [pL[0] + 4, pL[1] - 20], pL, [pL[0] - 10, pL[1] + 64]], 30, 'fire', { drips: 1 });
    EL.inkStroke(C, [[pR[0] + 20, pR[1] - 80], [pR[0] + 6, pR[1] - 24], pR, [pR[0] - 8, pR[1] + 58]], 30, 'frost', { drips: 1 });
    EL.inkStroke(C, [[pL[0] + 6, pL[1] + 4], [c[0] - 6, c[1] + 12], [c[0] + 14, c[1] + 6]], 15, 'fire', { tail: false, drips: 0, pool: false });
    EL.inkStroke(C, [[pR[0] - 6, pR[1] + 4], [c[0] + 20, c[1] + 10], [c[0] + 4, c[1] + 10]], 15, 'frost', { tail: false, drips: 0, pool: false }); });
  P.ground(C, 250, 170, 602);
  R.put();
  EL.pin(C, id, gI, g, a, s, { filter: 'url(#fig)' });
  R.over(['hand_f']);
  // the holes the points have punched, each with its lifted lip of cloth
  for (const q of [pL, pR]) C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="6" ry="3.6" fill="#050302"/><path d="M${f(q[0] - 7)},${f(q[1] + 3)}q7,6 14,0" fill="none" stroke="${C.pal[3]}" stroke-width="1.6" opacity="0.7"/>`);
  // the meeting: a white flash where the inks touch, the cracks of the shock crazing out through both inks, steam
  const mt = [c[0] + 8, c[1] + 10];
  EL.glow(C, mt, 70, 'frost', 0.9); C.glow(mt[0], mt[1], 34, '#fff4e0', 0.95);
  // the cracks run where the inks lie: one splits the frost stroke downward, one the fire stroke, one short spur
  EL.inFoe(C, F, () => { for (const pts of [[mt, [mt[0] + 10, mt[1] + 22], [pR[0] - 2, pR[1] + 30], [pR[0] - 12, pR[1] + 52]], [mt, [mt[0] - 16, mt[1] + 6], [pL[0] + 2, pL[1] + 22], [pL[0] - 12, pL[1] + 40], [pL[0] - 6, pL[1] + 58]], [mt, [mt[0] + 14, mt[1] - 12], [mt[0] + 20, mt[1] - 30]]]) {
      const dd = 'M' + pts.map(p2 => f(p2[0]) + ',' + f(p2[1])).join('L'); C.raw(`<path d="${dd}" fill="none" stroke="#0a0604" stroke-width="4" stroke-linejoin="round" opacity="0.85"/><path d="${dd}" fill="none" stroke="#dcecf2" stroke-width="1.5" stroke-linejoin="round" transform="translate(1.2,1.2)"/>`);
      const m2 = pts[2]; C.raw(`<path d="M${f(m2[0])},${f(m2[1])}l${f(9 + C.r() * 6)},${f(4 + C.r() * 8)}" fill="none" stroke="#0a0604" stroke-width="2.4"/>`); } });
  P.puffs(C, [mt[0] - 2, mt[1] - 14], 120, { w: 30, n: 5, drift: -0.5, col: '#eef0ec', shade: '#7a8a96', op: 0.7, curls: 0 });
  return C.svg();
};
