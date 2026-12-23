'use strict';
// Sighting Cut (helper E, 2026-12-22). A windmill hill at sunrise, very close to him. He has one eye shut and looks with the other along the flat of his raised blade -> past its tip, farther off, stands the foe -> the fresh cut slantwise over its breast lies exactly on that line.
// Anchor: the line eye, blade, cut. Layers: hill, mill -> foe, cut -> him -> blade -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du5'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_sighting_cut', { land: [930, 330] }), L = [900, 120], lit = '#ffe8b4'; T.millHill(C, { mill: [700, 112], mk: 0.74, sun: [1010, 226], crest: 452 });
  const M = Y.foe(C, [[950, 556], [948, 486], [944, 412], [940, 350], [932, 304]], 0.66, -1, { L: [760, 120], lit, eyes: 'wide', seed: 5, head: 4, rimW: 3.6, glow: 0.14 });
  M.axe([980, 360], [1034, 436], [1026, 346], -92, 116, 58, 1, 40); M.arm([902, 372], [880, 444], [896, 506], 'fist');
  const cut = [936, 364]; T.slashOn(C, [900, 330], [974, 398], 8.5, [[0.34, 28, 4], [0.66, 52, 5]]);
  const g = [534, 266], o = { at: [186, 846], scale: 2.5, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 4, head: 4, cape: 8 }, o, { n: g, f: [40, 760] }); K.lit(C, () => R.draw(), { dx: 8, dy: 5, rim: '#ffe8b4' });
  T.wink(C, R);
  U.rapier(C, g, Math.atan2(cut[1] - g[1], cut[0] - g[0]) / U.D2, 312, { k: 2.4 }); T.smear(C, g, Math.atan2(cut[1] - g[1], cut[0] - g[0]) / U.D2, 312, 2.4, 0.62); R.top(['hand_n']);
  return C.svg();
};
