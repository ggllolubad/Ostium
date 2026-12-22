'use strict';
// Yoke (repair 2026-12-22). A long uphill road: he goes bent under a carved ox-yoke across both shoulders, both hands up on it, two chained loads of black sacks
// swinging from its ends -> behind him the duelist and the alchemist, who had carried them, straighten their backs.
// Anchor: his shoulders. Seen a little from the front: the yoke's near end comes toward us at the left, its far end goes off at the right.
// Layers: hills, road -> companions -> far load, far half of the yoke, far arm -> him -> near half -> near fist -> near load.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_shoulder_their_burden', { land: [900, 240] }), H = W.hillRoad(C), sh0 = (x, w) => C.raw(`<ellipse cx="${x}" cy="${f(H.y(x) + 8)}" rx="${w}" ry="11" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  // the two behind: one with a hand to the small of his back, chest up; the other rolling a freed shoulder, looking ahead after him
  sh0(96, 54); sh0(236, 54);
  const a = A.fig(C, { torso: -9, head: -8 }, { cls: 'alchemist', at: [96, 440], scale: 0.52, hide: ['flask'] }, { n: [62, 424], f: [150, 372] }); K.lit(C, () => a.draw());
  const d = A.fig(C, { torso: -12, head: -6 }, { cls: 'duelist', at: [240, 424], scale: 0.54, hide: ['rapier', 'dagger'] }, { n: [272, 320], f: [214, 420] }); K.lit(C, () => d.draw());
  const o = { at: [602, 330], scale: 0.9, feet: { n: [468, 506], f: [716, 462] } }, pose = { torso: 27, head: -10 };
  const R0 = W.him(new (require('../kit').Card)('x', { back: false }), pose, o, {}), nk = R0.P('torso', [R0.h.J.head.pivot[0] - 34, R0.h.J.head.pivot[1] + 2]), n = [nk[0] - 236, nk[1] + 74], e = [nk[0] + 236, nk[1] - 66], at = t => [n[0] + (e[0] - n[0]) * t, n[1] + (e[1] - n[1]) * t];
  const R = W.him(C, pose, o, { n: { to: [at(0.17)[0], at(0.17)[1] + 2], len: 1.3, bend: -1, grip: -16 }, f: { to: [at(0.8)[0], at(0.8)[1] + 4], len: 1.35, bend: 1, grip: -16 } });
  const chain = (p, L, x) => { const q = [p[0] + x, p[1] + L]; PV.chainLinks(C, [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], q], { lk: 13, w: 5, col: '#6c6a68' }); return q; };
  for (const [x, y] of [[484, 552], [732, 506]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="66" ry="10" fill="#000" opacity="0.55" filter="url(#soft)"/>`); C.raw('<g filter="url(#fig)">'); const far = [at(0.945)[0], at(0.945)[1] + 14]; const fq = chain(far, 92, 16); W.blackSack(C, [fq[0], fq[1]], 128, -9, { seed: 5 }); W.oxYoke(C, n, e, { part: 'far', split: 0.44 }); C.raw('</g>');
  R.draw(); R.top('f', ['hand']);
  C.raw('<g filter="url(#fig)">'); W.oxYoke(C, n, e, { part: 'near', split: 0.52 }); C.raw('</g>'); R.only(['head'], true); R.top('n');
  C.raw('<g filter="url(#fig)">'); const nq = chain([at(0.05)[0], at(0.05)[1] + 18], 84, 20); W.blackSack(C, nq, 176, -8, { seed: 8 }); C.raw('</g>');
  return C.svg();
};
