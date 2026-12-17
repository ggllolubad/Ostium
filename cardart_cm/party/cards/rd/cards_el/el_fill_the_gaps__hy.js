'use strict';
// Infill. Funnel aimed from the chest in both hands. Chain: the foe carries three inks brushed in a ring on its
// breast, with gaps between them -> the elementalist levels his funnel at it by its hook, spout forward -> three thin
// threads of the missing inks arc out of the spout -> each falls into one gap, filling the ring to six (apply each course
// it lacks).
// Anchors: the funnel hangs from his far fist by its hook; the jets start at its spout (the funnel's image point); the ring
// and every dab are set on the foe's measured breast and clipped to its cloak.
// Layers: foe; ring (in the foe); hero; funnel; his fist over the hook; per ink: its dab, then its jet.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_fill_the_gaps', C = hy.card(id, { land: [640, 320], course: 'void' });
  P.inkDefs(C);
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, base0 = { torso: 10, head: -6, upperarm_f: -70, forearm_f: 4, thigh_n: -20, shin_n: 22, thigh_f: 18, hand_n: 30 };
  // his far fist holds the funnel's hook; his near palm steadies the cone from beneath (a point of the funnel's own image)
  const g0 = EL.hero(C, base0, [220, 490], 1.05, o).grip(), cone0 = P.pinAt([970, 40], g0, -100, 0.2, [560, 470]);
  const base = EL.reachPt(C, base0, [220, 490], 1.05, o, '_n', R0 => R0.palm(), [cone0[0] - 4, cone0[1] + 14], { sh: [-80, 10], el: [20, 120] }).pose;
  const R = EL.hero(C, base, [220, 490], 1.05, o), g = R.grip();
  // the funnel by its hook, turned on its side so its spout points at the foe
  const s = 0.2, hk = [970, 40], fa = -100, F0 = q => P.pinAt(hk, g, fa, s, q), spout = F0([640, 1110]);
  const F = hy.foe(C, 'stand', { at: [spout[0] + 320, 606], h: 540 });
  // the ring: set on the foe's measured breast, its radius from the breast's own width; the three inks it already
  // wears, with a gap between each
  const c = EL.onFoe(F, 0.56, 0.5), rr = EL.foeWidth(F, 0.56) * 0.34, ring = ['fire', 'void', 'frost', 'toxin', 'lightning', 'water'], pts = [];
  EL.inFoe(C, F, () => ring.forEach((cs, i) => { const a = -Math.PI / 2 + i * Math.PI / 3, q = [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr * 0.95]; pts.push(q); if (i % 2) return; const t = a + Math.PI / 2 + (C.r() - 0.5) * 0.6;
    EL.inkStroke(C, [[q[0] - Math.cos(t) * 20, q[1] - Math.sin(t) * 20], q, [q[0] + Math.cos(t) * 20, q[1] + Math.sin(t) * 20]], 17 + i * 2, cs, { drips: 1 }); }));
  P.ground(C, 280, 150, 600);
  R.put();
  EL.pin(C, id, hk, g, fa, s, { filter: 'url(#fig)' });
  R.over(['hand_f', 'hand_n']);
  // the three missing inks leave the spout together and part: each a thin jet that swells, turns over and comes down in
  // its own gap as a fresh wet dab (in the foe), a drop or two shed on the way; none is an even thread
  [1, 3, 5].forEach((i, j) => { const cs = ring[i], q = pts[i], s0 = [spout[0] + 2, spout[1] + (j - 1) * 2], lift = [70, 38, 6][j], arc = [];
    for (let k = 0; k <= 7; k++) { const t = k / 7; arc.push([s0[0] + (q[0] - s0[0]) * t, s0[1] + (q[1] - s0[1]) * t - Math.sin(Math.PI * t) * lift]); }
    EL.glow(C, q, 30, cs, 0.8); EL.inFoe(C, F, () => EL.inkBlot(C, q, 11, cs, { runs: 1 }));
    EL.sling(C, arc, [7.5, 6.5, 8][j], cs, { seed: 2 + j * 2, fingers: 2, twist: [0.3 + j * 0.14], tail: 0.3 });
    const dq = arc[4 + (j % 2)]; EL.drop(C, [dq[0] + 6, dq[1] + 16 + j * 3], [3.5, 2.6, 3][j], cs, [1, 0.8]); });
  return C.svg();
};
