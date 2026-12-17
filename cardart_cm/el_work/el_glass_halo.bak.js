'use strict';
// Hand Mirror. His back to the foes (he faces left), the far arm raised in front of him holding the hand mirror up at
// eye level; the near arm hangs. Seen from the knees up, the foes standing behind him on the right.
// Chain: three foes behind him wear four different inks between them (fire, frost, toxin, void) -> he watches them in
// his hand mirror without turning: the glass shows them, each with its colours -> the colours the glass holds come off
// it as a ring of glassy light round him, one band for each course (every hero gains Ward for each different course on
// the foes).
// Anchors: the mirror's handle is in his measured far fist (image point on the grip) and the glass stands up from it;
// the reflection is drawn inside the traced glass (trace/el__el_glass_halo.json) and is the same three foes, small and
// reversed, with the same marks; the ring is centred on his measured head and torso; the marks on the foes are placed
// on their measured bodies and clipped to them.
// Layers: foes and their marks; the back half of the ring; hero; mirror; reflection in the glass; the front half of the
// ring; glints.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_glass_halo', C = hy.card(id, { land: [400, 250], course: 'frost' });
  P.inkDefs(C);
  const MARK = [[['fire', 0.64, 0.4, 24], ['frost', 0.44, 0.55, 19]], [['toxin', 0.6, 0.45, 22]], [['void', 0.56, 0.4, 21], ['fire', 0.38, 0.6, 15]]];
  const foes = [[780, 440], [905, 410], [1030, 385]].map(([x, h], i) => hy.foe(C, 'stand', { at: [x, 590 - i * 8], h }));
  foes.forEach((F, i) => EL.inFoe(C, F, () => MARK[i].forEach(([k, v, u, r], j) => { const q = EL.onFoe(F, v, u); EL.glow(C, q, r * 2.2, k, 0.6); EL.inkBlot(C, q, r, k, { runs: 1, a: i * 40 + j * 70 }); })));
  // the hero, facing left, the mirror held up before his face
  const pose = { torso: -6, head: 4, upperarm_f: -98, forearm_f: 66, hand_f: -10, upperarm_n: 10, forearm_n: 100, hand_n: 20, thigh_n: -8, shin_n: 8, thigh_f: 10 };
  const A = EL.ally(C, 'elementalist', pose, [470, 540], 1.12, { mirror: true, hide: ['sign', 'book'] }), g = A.grip(), hd = A.J('head'), tor = A.J('torso');
  // the ring: an ellipse round his head and shoulders, tipped, in four bands of colour; the back half drawn behind him
  const rc = [hd[0] + 14, hd[1] + 36], rx = 112, ry = 28, tilt = -8, BANDS = ['fire', 'frost', 'toxin', 'void'];
  const ring = (a0, a1, k, i) => { const pts = []; for (let j = 0; j <= 16; j++) { const t = (a0 + (a1 - a0) * j / 16) * Math.PI / 180, x = Math.cos(t) * (rx + i * 9), y = Math.sin(t) * (ry + i * 3), r = tilt * Math.PI / 180; pts.push([rc[0] + x * Math.cos(r) - y * Math.sin(r), rc[1] + x * Math.sin(r) + y * Math.cos(r)]); }
    const d = CK.pathD(pts, false); C.raw(`<path d="${d}" fill="none" stroke="${EL.INKC[k].glow}" stroke-width="8" stroke-linecap="round" opacity="0.3"/><path d="${d}" fill="none" stroke="${EL.INKC[k].glow}" stroke-width="2.6" opacity="0.8"/><path d="${d}" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.6" transform="translate(0,-2)"/>`); };
  BANDS.forEach((k, i) => ring(190, 350, k, i));
  A.put();
  // the mirror: its handle in his fist, the glass standing up and a little forward of it
  const s = 0.27, hI = [522, 770], cI = [316, 315], ang = -128, a = ang - Math.atan2(cI[1] - hI[1], cI[0] - hI[0]) * 180 / Math.PI, M = q => P.pinAt(hI, g, a, s, q);
  EL.pin(C, id, hI, g, a, s, { filter: 'url(#fig)' });
  // in the glass: the three foes, small and reversed, each with its own marks, and their colours glowing off the glass
  const TR = require('../surf').feats('el__' + id), glass = TR.regions.glassE.map(M), gc = M(cI), gr = 262 * s, gid = 'mg' + C.id_();
  C.def(`<clipPath id="${gid}"><path d="${CK.pathD(glass, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${gid})"><path d="${CK.pathD(glass, true)}" fill="#2a3440"/>`);
  C.glow(gc[0], gc[1], gr * 1.2, '#8aa8c0', 0.5);
  const mini = [[0.45, 0.62], [0, 0.72], [-0.42, 0.8]].map(([dx, k], i) => hy.foe(C, 'stand', { at: [gc[0] + dx * gr, gc[1] + gr * 0.78], h: gr * 1.3 * k, flip: true }));
  mini.forEach((F, i) => EL.inFoe(C, F, () => MARK[i].forEach(([k, v, u, r], j) => { const q = EL.onFoe(F, v, u); EL.glow(C, q, r * 1.2, k, 0.9); EL.inkBlot(C, q, Math.max(3, r * 0.3), k, { runs: 0, a: j * 70 }); })));
  C.raw(`<path d="M${f(gc[0] - gr * 0.7)},${f(gc[1] - gr * 0.2)}L${f(gc[0] - gr * 0.2)},${f(gc[1] - gr * 0.75)}" stroke="#ffffff" stroke-width="${f(gr * 0.12)}" opacity="0.35" stroke-linecap="round"/></g>`);
  A.put(['hand_f']);
  // the front half of the ring, over him
  BANDS.forEach((k, i) => ring(-10, 170, k, i));
  return C.svg();
};
