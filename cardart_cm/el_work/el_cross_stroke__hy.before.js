'use strict';
// Dividers. Chain: the foe has just been knocked back and staggers -> the elementalist's dividers stand stuck in its
// breast, one point in a stroke of fire ink and the other in a stroke of frost ink -> shaken by the blow, the two inks have
// run together between the points -> where they meet they flare: the cold cracks the hot, a white flash with steam and a
// split running out from it (Conjoin: Thermal Shock).
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_cross_stroke', C = hy.card(id, { land: [620, 300], course: 'fire' });
  P.inkDefs(C);
  const F = hy.foe(C, 'recoil', { at: [640, 608], h: 500 });
  // the stagger: motion strokes behind it, the way it was knocked
  C.streaks({ from: [F.chest[0] - 140, F.chest[1]], dir: [-1, 0.1], n: 6, len: 160, spread: 200, col: C.pal[3], op: 0.4 });
  const c = [F.chest[0] + 40, F.chest[1] + 90];
  // the two inks, laid side by side, and their run-together between the points
  EL.inkStroke(C, [[c[0] - 70, c[1] - 50], [c[0] - 56, c[1] + 14], [c[0] - 66, c[1] + 90]], 28, 'fire', { drips: 1 });
  EL.inkStroke(C, [[c[0] + 60, c[1] - 90], [c[0] + 50, c[1] - 22], [c[0] + 64, c[1] + 60]], 28, 'frost', { drips: 1 });
  EL.inkStroke(C, [[c[0] - 50, c[1] + 16], [c[0], c[1]], [c[0] + 44, c[1] - 16]], 14, 'fire', { tail: false, drips: 0 });
  // the dividers stuck in: points buried in each ink, the head standing out from the foe's breast
  const pL = [c[0] - 56, c[1] + 18], pR = [c[0] + 50, c[1] - 20], A = [42, 1040], B = [447, 1000];
  const ds = Math.hypot(pR[0] - pL[0], pR[1] - pL[1]) / Math.hypot(B[0] - A[0], B[1] - A[1]), da = Math.atan2(pR[1] - pL[1], pR[0] - pL[0]) * 180 / Math.PI - Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
  EL.pin(C, id, A, pL, da, ds, { filter: 'url(#fig)' });
  // the holes the points have punched, a fleck of splinter at each
  for (const q of [pL, pR]) C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="5" ry="3" fill="#0a0604"/>`);
  // the flare where they meet: a white hot-cold flash, steam off it, a crack splitting out across the foe's breast
  EL.glow(C, c, 90, 'frost', 0.9); C.glow(c[0], c[1], 50, '#fff4e0', 0.9);
  for (const cr of [[c, [c[0] + 26, c[1] + 50], [c[0] + 10, c[1] + 110], [c[0] + 40, c[1] + 170]], [c, [c[0] - 30, c[1] - 40], [c[0] - 20, c[1] - 90]]]) {
    P.dry(C, cr.map(q => [q[0] + 2, q[1] + 2]), 7, '#cfe4ee', { dry: 0.8, op: 0.7, bristles: 3, body: false });
    P.dry(C, cr, 6, '#05030a', { dry: 0.7, op: 0.95, bristles: 3 }); }
  P.puffs(C, [c[0] + 4, c[1] - 20], 200, { w: 36, n: 6, drift: 0.5, col: '#eef0ec', shade: '#7a8a96', op: 0.75, curls: 0 });
  return C.svg();
};
