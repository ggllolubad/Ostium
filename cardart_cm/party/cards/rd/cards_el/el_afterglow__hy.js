'use strict';
// Afterglow. Standing at the brazier, leaning a little over it with both hands held out over the coals, palms to the
// heat. Seen from the knees up; the brazier stands on the floor before him.
// Chain: the round's fire has burnt down in the brazier: no flame left, only a bed of coals under ash -> but the coals
// still glow, and where his inks were burnt in it the ash glows in their colours (one for each Conjunction) -> the
// elementalist holds his hands over it and takes the warmth into the next round (draw more next round; vigour).
// Anchors: the brazier stands on the floor by its front foot (image point), its other feet where the cut-out puts them
// (each with its own contact shadow); the coals and the coloured glows lie inside the traced ash face's ellipse
// (trace/el__el_afterglow.json), the coals drawn over the cut-out's cold ones; his palm and fist are solved to hang just
// above the face; the heat rises from the face to his hands.
// Layers: floor shadows; brazier; glows in the ash; coals; heat haze and thin smoke; hero; the light on his hands.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_afterglow', C = hy.card(id, { land: [690, 330], course: 'fire' });
  P.inkDefs(C);
  const s = 0.31, frontI = [202, 1000], front = [600, 600], T = q => P.pinAt(frontI, front, 0, s, q);
  for (const q of [[202, 1000], [610, 880], [990, 770]]) { const p = T(q); C.raw(`<ellipse cx="${f(p[0] + 6)}" cy="${f(p[1])}" rx="13" ry="4" fill="#000" opacity="0.6" filter="url(#soft)"/>`); }
  C.raw(`<ellipse cx="${f(T([560, 900])[0])}" cy="${f(T([560, 900])[1])}" rx="${f(330 * s)}" ry="${f(90 * s)}" fill="#000" opacity="0.4" filter="url(#soft)"/>`);
  EL.pin(C, id, frontI, front, 0, s, { filter: 'url(#fig)' });
  // the ash face (its fitted ellipse), darkened where the bed has burnt and lit from inside
  const TR = S.feats('el__' + id), face = TR.regions.faceE.map(T), cx = face.reduce((a, q) => a + q[0], 0) / face.length, cy = face.reduce((a, q) => a + q[1], 0) / face.length;
  const at = (u, v) => { // a point on the face: u -1..1 along its long axis, v -1..1 across it
    const far = face.reduce((a, q) => (Math.hypot(q[0] - cx, q[1] - cy) > Math.hypot(a[0] - cx, a[1] - cy) ? q : a)), A = [far[0] - cx, far[1] - cy], la = Math.hypot(A[0], A[1]), ua = [A[0] / la, A[1] / la], nb = [-ua[1], ua[0]];
    const lb = Math.min(...face.map(q => Math.abs((q[0] - cx) * nb[0] + (q[1] - cy) * nb[1])).filter(v2 => v2 > 0)) || 1, lbx = Math.max(...face.map(q => Math.abs((q[0] - cx) * nb[0] + (q[1] - cy) * nb[1])));
    return [cx + ua[0] * la * u + nb[0] * lbx * v, cy + ua[1] * la * u + nb[1] * lbx * v]; };
  const cid = 'af' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${CK.pathD(face, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})"><path d="${CK.pathD(face, true)}" fill="#3a3430"/>`);
  // the inks burnt in it, each still glowing its colour in the ash (four: fire, lightning, frost, void)
  for (const [u, v, k] of [[-0.5, 0.1, 'lightning'], [-0.05, -0.35, 'frost'], [0.42, 0.2, 'void'], [0.1, 0.4, 'fire']]) EL.glow(C, at(u, v), 70, k, 0.9);
  C.glow(cx, cy, 160, '#ff8a3a', 0.8);
  // the ash itself: pale crust in patches over the glow
  for (let k = 0; k < 9; k++) { const q = at(-0.8 + k * 0.2, (k % 3 - 1) * 0.55); C.raw(`<path d="${CK.pathD(CK.blob(C.r, q, 22 + (k % 3) * 6, 9, 0.5, 0.5), true)}" fill="#8a847c" opacity="0.55"/>`); }
  C.raw('</g>');
  // the coals: lumps of crust split by glowing cracks, heaped toward the middle, smaller toward the rim
  [[-0.62, 0.05, 14], [-0.35, -0.3, 17], [-0.3, 0.38, 15], [-0.02, 0.05, 21], [0.25, -0.35, 16], [0.3, 0.3, 18], [0.58, -0.02, 14], [0.05, -0.62, 11], [-0.08, 0.6, 12], [0.72, 0.4, 10]].forEach(([u, v, r], i) => EL.ember(C, at(u, v), r * 1.15, { crust: i % 3 === 0 ? 2 : 3, hot: i % 3 === 0 ? 1 : 0.4 }));
  // the coloured light the burnt inks give off, sitting on the coals beside them
  for (const [u, v, k] of [[-0.5, 0.1, 'lightning'], [-0.05, -0.35, 'frost'], [0.42, 0.2, 'void']]) { const q = at(u, v); C.raw(`<path d="${CK.pathD(CK.blob(C.r, [q[0], q[1] + 4], 10, 8, 0.4, 0.5), true)}" fill="${EL.INKC[k].glow}" opacity="0.9" style="mix-blend-mode:screen"/>`); EL.glow(C, q, 40, k, 0.9); }
  C.glow(cx, cy - 30, 220, '#ffa050', 0.55);
  // the hero: both hands held out over the coals
  const o = { hide: ['sign', 'book'] }, sc = 1.08, atH = [300, 500];
  let pose = { torso: 16, head: 10, thigh_n: -8, shin_n: 8, thigh_f: 10, shin_f: 4, hand_n: 60 };
  const hn = at(-0.62, 0.1), hf = at(-0.3, -0.3);
  pose = EL.reachPt(C, pose, atH, sc, o, '_n', R0 => R0.palm(), [hn[0], hn[1] - 52], { sh: [-110, 20], el: [0, 140], step: 3 }).pose;
  pose = EL.reachPt(C, pose, atH, sc, o, '_f', R0 => R0.grip(), [hf[0], hf[1] - 64], { sh: [-140, 20], el: [-10, 72], step: 3 }).pose;
  const R = EL.hero(C, pose, atH, sc, o), pm = R.palm(), g = R.grip();
  // the heat going up off the bed to his hands: a waver in the air, and a thin smoke off the far side
  for (let k = 0; k < 3; k++) { const b = at(-0.6 + k * 0.3, -0.1); P.dry(C, [b, [b[0] - 6, b[1] - 30], [b[0] + 6, b[1] - 56], [b[0] - 4, b[1] - 84]], 7, '#ffc890', { dry: 1, op: 0.28, bristles: 3, body: false, profile: t => Math.sin(Math.PI * t) }); }
  S.smoke(C, [at(0.55, -0.2), [at(0.55, -0.2)[0] + 20, at(0.55, -0.2)[1] - 90], [at(0.55, -0.2)[0] - 10, at(0.55, -0.2)[1] - 200]], 26, { op: 0.35 });
  R.put();
  // the coals' light on his palm and fist and on his face from below
  C.glow(pm[0], pm[1] + 10, 60, '#ff9a4a', 0.7); C.glow(g[0], g[1] + 10, 50, '#ff9a4a', 0.6);
  return C.svg();
};
