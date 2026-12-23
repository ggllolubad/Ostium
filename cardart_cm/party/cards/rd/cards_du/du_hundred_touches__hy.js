'use strict';
// Bout (batch du-F, 2026-12-22). The end wall of a tilt-yard at noon, fresh limewash. A foe has its back to it -> the rapier has gone in all round it, touch after touch, so close that the slits stand where its outline stood; others went through its cloak and the white shows in them -> it is sagging, a hand on the one that told, and his point is just coming out of the last slit, a hand from its shoulder.
// Anchor: the outline of holes. Layers: wall -> foe's shadow -> holes -> foe, light holes -> him -> blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), W = require('../parts_bw'), T3 = require('../parts_du3'), { hy, f } = K;
module.exports = () => { const C = hy.card('du_hundred_touches', { land: [330, 300] }), L = [700, 40], lit = '#fff0c8'; T.tiltWall(C);
  C.raw(`<path d="M230,${570}L236,330L236,180L320,120L420,230L450,390L470,570Z" fill="#5c4420" opacity="0.45" transform="translate(-34,26)" filter="url(#soft)"/>`);
  // where it stood: the touches that went by it, one above another, all round head and shoulders
  const last = [474, 298]; for (const [x, y, l, a, s] of [[180, 462, 28, 80, 1], [198, 352, 34, 98, 2], [178, 276, 26, 70, 3], [216, 184, 32, 106, 4], [286, 104, 35, 18, 6], [386, 122, 28, 156, 7], [452, 190, 34, 100, 8], [500, 404, 32, 82, 11], [560, 170, 27, 60, 5]]) T.thrustSlit(C, [x, y], l, a, s); T.thrustSlit(C, last, 30, 90, 10);
  const M1 = Y.foe(C, [[336, 594], [352, 520], [350, 430], [328, 348], [308, 296]], 0.9, 1, { L, lit, eyes: 'wide', seed: 5, head: 20, rimW: 4, glow: 0.12, shadow: true }); M1.arm([286, 366], [226, 440], [240, 524], null); W.sword(C, [240, 524], [166, 596], { w: 10 }); M1.grip([240, 524], 136);
  for (const [x, y, l, a, bl] of [[318, 392, 30, 70, 0], [306, 474, 32, 104, 54], [352, 532, 30, 78, 0], [404, 510, 28, 100, 0], [384, 384, 28, 84, 0]]) T.clothSlit(C, [x, y], l, a, bl, x); 
  T3.thinRun(C, [[366, 462], [370, 510], [366, 566]], 8, 5); T3.thinRun(C, [[380, 462], [386, 492], [384, 520]], 5, 9); M1.arm([376, 372], [446, 432], [388, 452], 'open', true);
  const o = { at: [812, 350], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] }, g = [846, 246], e = [last[0] + 16, last[1]], a = U.ang(g, e), Lb = Math.hypot(e[0] - g[0], e[1] - g[1]); U.feetShadow(C, [700, 904], 600, 1);
  const R = U.fit(C, 'duelist', { torso: 0, head: 2, cape: 40, sash: 26 }, o, { n: g, f: [690, 184], feet: { n: [694, 572], f: [904, 574] } });
  K.lit(C, () => R.draw(), { dx: -5, dy: 5, rim: lit }); T.steel(C, g, a, Lb, { w: 10, k: 1.3 }); R.top(['hand_n']);
  // lime and crumbs drawn out after the point
  C.raw('<path d="M478,292Q496,280 512,290T548,284Q540,302 516,304T478,306Z" fill="#fff8e4" opacity="0.75" filter="url(#soft)"/>'); for (const [x, y, z] of [[492, 316, 4], [508, 330, 3], [486, 338, 5], [522, 312, 2.6]]) C.raw(`<path d="M${x - z},${y}L${x},${y - z}L${x + z},${y}L${x},${y + z * 0.8}Z" fill="#f4e8c8" stroke="#6c5430" stroke-width="1.8"/>`); return C.svg(); };
