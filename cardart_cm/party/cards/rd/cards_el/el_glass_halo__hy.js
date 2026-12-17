'use strict';
// Hand Mirror. His back to the foes (he faces left), the far arm raised in front of him holding the hand mirror up at
// eye level; the near arm hangs. Seen from the knees up, the foes standing behind him on the right.
// Chain: three foes behind him wear four different inks between them (fire, frost, toxin, void) -> he watches them in
// his hand mirror without turning: the glass shows them, each with its colours -> the glass throws those colours back
// as light, four faint shafts that fall on him and lie along his own outline as a sheen in the four colours (every
// hero gains Ward for each different course on the foes: the ward is the light the mirror lays on the company).
// Anchors: the mirror's handle is in his measured far fist (image point on the grip) and the glass stands up from it;
// the reflection is drawn inside the traced glass (trace/el__el_glass_halo.json) and is the same three foes, small and
// reversed, with the same marks; the shafts leave the traced glass and end on his measured head, shoulder and chest;
// the sheen is masked by his own drawn silhouette (EL.lightOn), its rim the band of outline that faces the glass.
// Layers: foes and their marks; hero; the sheen on him; mirror; reflection in the glass; the shafts; his fist.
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
  // the four colours the glass holds, thrown back off it as light: a faint shaft of each from the glass to him, ending
  // on his face, his shoulder, his chest and his arm; the glass itself bright with them
  const BANDS = ['fire', 'frost', 'toxin', 'void'], fo = { at: [470, 540], scale: 1.12, mirror: true, hide: ['sign', 'book'] };
  const face = A.pts('head').filter(q => q[1] > 245 && q[1] < 285).reduce((a, q) => (q[0] < a[0] ? q : a), [1e9, 0]), chest = A.pts('torso').filter(q => q[1] > 330 && q[1] < 380).reduce((a, q) => (q[0] < a[0] ? q : a), [1e9, 0]);
  const ends = [[face[0] + 6, face[1]], A.most('head', [-0.4, -1]), A.most('upperarm_f', [0.2, -1]), chest];
  // where each beam lands, the light lies on him along his own outline (the rim that faces the glass) and tints him a
  // little round it: fire on his face, frost on his hood, toxin along his raised arm, void down his breast
  BANDS.forEach((k, i) => EL.lightOn(C, 'elementalist', pose, fo, { from: gc, cols: [k, k], k: 14, rim: 1, wash: i === 3 ? 0.28 : 0.4, spot: [ends[i], i === 2 ? 70 : 58] }));
  if (0) console.warn('ENDS2 '+JSON.stringify(ends.map(q=>q.map(Math.round)))+' '+JSON.stringify(ends.map(q=>q.map(Math.round)))+' gc '+gc.map(Math.round)+' hd '+hd.map(Math.round)+' pel '+A.J('pelvis').map(Math.round)+' tor '+A.J('torso').map(Math.round));
  const gl = glass.slice().sort((p, q) => (p[0] - gc[0]) * (hd[0] - gc[0]) + (p[1] - gc[1]) * (hd[1] - gc[1]) - ((q[0] - gc[0]) * (hd[0] - gc[0]) + (q[1] - gc[1]) * (hd[1] - gc[1]))).slice(-14);
  const sid = 'sh' + C.id_(); C.def(`<filter id="${sid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>`);
  BANDS.forEach((k, i) => { const e = ends[i], a0 = gl[Math.floor(i * gl.length / 4)], a1 = gl[Math.min(gl.length - 1, Math.floor((i + 1) * gl.length / 4))], n = [-(e[1] - gc[1]), e[0] - gc[0]], ln = Math.hypot(n[0], n[1]);
    const w = 14, e0 = [e[0] + n[0] / ln * w, e[1] + n[1] / ln * w], e1 = [e[0] - n[0] / ln * w, e[1] - n[1] / ln * w];
    C.raw(`<path d="${poly([a0, a1, e1, e0])}" fill="${EL.INKC[k].glow}" opacity="0.34" filter="url(#${sid})" style="mix-blend-mode:screen"/><path d="${poly([a0, a1, e1, e0])}" fill="${EL.INKC[k].glow}" opacity="0.14" style="mix-blend-mode:screen"/>`);
    EL.glow(C, e, 34, k, 0.55); });
  BANDS.forEach((k, i) => EL.glow(C, gl[Math.floor((i + 0.5) * gl.length / 4)], gr * 0.6, k, 0.6));
  A.put(['hand_f']);
  return C.svg();
};
