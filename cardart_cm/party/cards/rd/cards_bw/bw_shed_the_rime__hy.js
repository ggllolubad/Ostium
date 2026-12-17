'use strict';
// Icicle Fringe. Chain: a fringe of icicles has grown all along the underside of the door's lintel (the Block he lets
// go) -> the fringe gives way: icicles snap off their stubs and fall, point first -> onto the foes standing under it:
// one has already struck a hood and stuck there, and frost spreads on them (Frost per 2 Block lost).
// The fringe hangs from the beam's real underside (trace/bw_shed_the_rime.json), straight down.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_shed_the_rime', { land: [560, 330], course: 'frost' }); P.inkDefs(C);
  const Fs = [hy.foe(C, 'cower', { at: [300, 612], h: 320 }), hy.foe(C, 'recoil', { at: [585, 612], h: 350 }), hy.foe(C, 'cower', { at: [850, 612], h: 310, flip: true })];
  const id = 'bw_shed_the_rime', pl = { at: [560, 118], h: 236, rot: 9.5 };
  K.obj(C, id, pl);
  const under = S.chainOf(S.region(id, pl, 'body'), 'near'), top = S.chainOf(S.region(id, pl, 'body'), 'far');
  S.snowLedge(C, top.slice(1, -1).map(p => [p[0], p[1] + 3]), 14);
  // the fringe still hanging, and gaps in it where icicles have just let go
  const n = under.length, seg = (a, b) => under.slice(Math.round(a * (n - 1)), Math.round(b * (n - 1)) + 1).map(p => [p[0], p[1] - 4]);
  for (const [a, b] of [[0.06, 0.13], [0.2, 0.46], [0.56, 0.78], [0.88, 0.96]]) S.iciclesOn(C, seg(a, b), 92);
  // the ones falling: each straight below the gap it left, point down, with the streak of its fall above it
  const rootAt = x => under.reduce((m, q) => Math.abs(q[0] - x) < Math.abs(m[0] - x) ? q : m);
  for (const [F, drop, L] of [[Fs[0], 52, 74], [Fs[2], 70, 64]]) { const r = rootAt(F.top[0] + 4); S.iciclesOn(C, [[r[0] - 9, r[1] - 4], [r[0] + 9, r[1] - 4]], 12); S.iceDart(C, [r[0], r[1] + drop], L, { fall: drop - 14, w: 15 }); }
  // one already home: it has struck the middle foe's hood and stands in it, its point buried under the snow there
  const h1 = Fs[1].top, r1 = rootAt(h1[0] + 8); S.iciclesOn(C, [[r1[0] - 9, r1[1] - 4], [r1[0] + 9, r1[1] - 4]], 12); S.iceDart(C, [h1[0] + 8, h1[1] - 66], 76, { fall: 40, w: 15 });
  for (const F of Fs) S.snowFoe(C, F, 1.2);
  P.snow(C, 34);
  return C.svg();
};
