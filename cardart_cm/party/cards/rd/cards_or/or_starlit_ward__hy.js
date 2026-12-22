'use strict';
// Starlight (or_starlit_ward, or-b3 redraw, 2026-12-22). A hut high in the mountains, the hearth cold. The bulwark has gone down on one knee, worn out -> she swings a great many-pointed glass lantern over him on its pole -> its starlight comes down on him like clear water, lies on his helm and shoulders and pools round him on the boards.
// Anchor: the lantern. Layers: hut -> pool -> bulwark -> fall of light -> lantern -> her -> pole -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_starlit_ward', { land: [370, 250] }), s = [372, 134], lit = '#dce8ff'; N.alpineHut(C);
  for (const [rx, ry, o] of [[270, 40, 0.3], [200, 28, 0.45], [120, 16, 0.6]]) C.raw(`<ellipse cx="350" cy="574" rx="${rx}" ry="${ry}" fill="#cfe0ff" opacity="${o}" filter="url(#soft)"/>`);
  N.starFall(C, [s[0], s[1] + 50], 70, [140, 590], 576, { op: 0.8, n: 260 });
  const oB = { at: [320, 482], scale: 0.98, hide: ['door', 'mace', 'bedroll'] }, B = U.fit(C, 'bulwark', { torso: 24, head: 14 }, oB, { n: [440, 452], feet: { n: [452, 558], f: [176, 572] }, heel: { f: 40 } }); K.lit(C, () => B.draw(), { dx: 2, dy: 11, rim: '#ffffff' });
  N.starFall(C, [s[0], s[1] + 50], 66, [190, 540], 560, { op: 0.2, n: 260, seed: 7 }); N.starLantern(C, s, 92);
  const o = { at: [880, 540], scale: 1.36, mirror: true }, a = [900, 470], b = [376, 14], g = t => U.L2(a, b, t), R = O.orac(C, 'oracle', { torso: 4, head: -4 }, o, { n: g(0.2), f: g(0.42) }); K.lit(C, () => R.draw({ near: false }), { dx: 8, dy: 4, rim: lit }); N.robeFall(C, o.at, o.scale, { m: -1, dx: -30, dy: 4 });
  A.tube(C, [a, g(0.5), b], 17, 13, { col: '#7a5a3c', dark: '#1c110a', lite: '#e4d8d0', w: 5, lx: -1 }); X.line(C, [[392, 16], [374, 8], [366, 22], [374, 32]], 11, INK); X.line(C, [[392, 16], [374, 8], [366, 22], [374, 32]], 5.5, '#9aa0ac'); K.lit(C, () => { R.topF(); }); K.lit(C, () => R.topN(), { dx: 7, dy: 4, rim: lit });
  return C.svg();
};
