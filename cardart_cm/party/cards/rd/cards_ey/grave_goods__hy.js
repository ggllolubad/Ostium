'use strict';
// Grave Goods (exhaust set, Hexweaver). Chain: the things that have burnt (a comb, a cup, a knife, each charred) ->
// the Hexweaver lays them out on a tomb slab before the foes' line as goods for their graves, the last, the knife, still
// in her hand as she sets it down -> each foe, standing behind the slab, bows its hood and looks down at the one laid
// before it (Doom on every foe, more with the exhausted pile).
// Anchor: the slab's top face. Each good lies on it straight in front of a foe; her near fist is solved to the slab
// top at its left end, and the knife is pinned in that fist, lying along the top face.
// Layers: floor -> foes -> slab (hides them below the knee) -> the goods and their thin smoke -> hero -> the knife ->
// her fist again over its grip.
const K = require('../r2kit'), P = require('../r2parts'), Y = require('../parts_ey'), X = Y.HX, { hy, f } = K;
const DBG = process.env.EY_DBG;
// foes bowing their hoods to look at the floor before them, each a little differently
Object.assign(hy.FOE_POSES, { ey_look0: { lean: 6, head: 26 }, ey_look1: { lean: 13, head: 38 }, ey_look2: { lean: 4, head: 30 } });
module.exports = () => {
  const C = hy.card('grave_goods', { land: [780, 330] }); P.inkDefs(C); Y.defs(C);
  const yFar = 452, yNear = 512, top = (x, k) => [x, yFar + (yNear - yFar) * k];
  Y.floor(C, 440);
  const xs = [640, 808, 970], hs = [450, 430, 445];
  const F = xs.map((x, i) => hy.foe(C, 'ey_look' + i, { at: [x + 40, 560], h: hs[i] }));
  S().slab(C, 470, 1110, yFar, yNear, { col: '#6f6878', inset: 40 });
  // the slab is a grave's lid: a border incised round its top face (a dark groove, a lit lower lip)
  { const q = [[530, yFar + 10], [1060, yFar + 10], [1080, yNear - 10], [505, yNear - 10]]; C.raw(`<path d="${Y.D(q, true)}" fill="none" stroke="#1a1418" stroke-width="3" opacity="0.7"/><path d="${Y.D(q.map(p => [p[0], p[1] + 2.4]), true)}" fill="none" stroke="#b0a8b8" stroke-width="1.4" opacity="0.5"/>`); }
  // the goods, each on the slab straight under the bowed hood that looks at it
  const g = F.map(Fi => Fi.head[0] - 40);
  Y.comb(C, top(g[1], 0.5), -4, 108); Y.cup(C, top(g[2] + 6, 0.66), 74);
  Y.smoke(C, [[g[1] + 10, top(0, 0.4)[1] - 10], [g[1] + 2, top(0, 0)[1] - 50], [g[1] + 16, top(0, 0)[1] - 100]], 8, { op: 0.4 });
  Y.smoke(C, [[g[2] + 6, top(0, 0.62)[1] - 56], [g[2] - 4, top(0, 0)[1] - 100], [g[2] + 10, top(0, 0)[1] - 150]], 8, { op: 0.4 });
  // her: crouched at the slab's left end, the near fist low on its top face, laying the knife down before the first foe
  const sc = 1.16, o = { at: [318, 440], scale: sc, rot: 0, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const near = X.reach({ torso: 24, head: 20, thigh_n: 4, shin_n: -4 }, o, 'n', [g[0] - 96, top(0, 0.55)[1] - 6], { sh: [-120, 60], el: [-90, 90] }), Fn = near.c;
  const R = X.draw(C, near.pose, o);
  C.raw(`<path d="M${f(Fn[0] + 40)},${f(Fn[1] + 22)}L${f(Fn[0] + 150)},${f(Fn[1] + 34)}" stroke="#000" stroke-width="8" opacity="0.35" stroke-linecap="round" filter="url(#eyb2)"/>`);
  Y.burntKnife(C, [Fn[0] - 22, Fn[1] + 4], 9, 170);
  X.draw(C, near.pose, o, { only: ['hand_n'] });
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ near: [near.a, near.b, Math.round(near.d)], Fn, heads: F.map(q => q.head.map(Math.round)) })); for (const q of [Fn].concat(F.map(q => q.head))) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};
function S() { return require('../surf'); }
