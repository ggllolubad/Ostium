'use strict';
// Starlight (or_starlit_ward, third drawing, 2026-12-22). A hut high in the mountains, the hearth cold. She has stood a tall pole on the boards at her own side -> from the round crook at its top a great many-pointed glass lantern hangs over the bulwark -> its starlight comes down on him like clear water and pools round him; he stands and lifts his visor to it.
// Anchor: the lantern. Layers: hut -> pool, fall of light -> bulwark -> lantern -> her -> pole -> her fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_starlit_ward', { land: [420, 250] }), s = [470, 166], lit = '#dce8ff'; N.alpineHut(C);
  for (const [rx, ry, o] of [[270, 36, 0.3], [200, 26, 0.45], [120, 15, 0.6]]) C.raw(`<ellipse cx="410" cy="590" rx="${rx}" ry="${ry}" fill="#cfe0ff" opacity="${o}" filter="url(#soft)"/>`);
  N.starFall(C, [s[0], s[1] + 40], 64, [200, 610], 590, { op: 0.8, n: 260 });
  const oB = { at: [404, 632], scale: 1.04, hide: ['door', 'mace', 'bedroll'] }, B = U.fit(C, 'bulwark', { torso: -4, head: -24 }, oB, { n: [500, 590] }); K.lit(C, () => B.draw(), { dx: -3, dy: 11, rim: '#ffffff' });
  N.starFall(C, [s[0], s[1] + 50], 56, [280, 560], 580, { op: 0.16, n: 200, seed: 7 }); N.starLantern(C, s, 82);
  // the pole on her side, its short arm and brace
  const o = { at: [856, 560], scale: 1.36, mirror: true }, ft = [676, 630], tp = [668, 12], W0 = { col: '#7a5a3c', dark: '#1c110a', lite: '#e4d8d0', w: 5, lx: -1 }, g = U.L2(ft, tp, 0.29), R = O.orac(C, 'oracle', { torso: 2, head: -4 }, o, { n: g }); K.lit(C, () => R.draw({ near: false }), { dx: 8, dy: 4, rim: lit }); N.robeFall(C, o.at, o.scale, { m: -1, dx: -30, dy: 4 });
  // one ash pole steamed over at its top into a round crook, like a shepherd's: no beam, no brace
  A.tube(C, [ft, [675, 460], [672, 280], [664, 150], [640, 70], [586, 18], [518, 6], [476, 24], [470, 50]], 20, 11, W0); C.raw(`<circle cx="470" cy="56" r="9" fill="#c8a050" stroke="${INK}" stroke-width="4.5"/>`);
  K.lit(C, () => R.topN(), { dx: 7, dy: 4, rim: lit });
  return C.svg();
};
