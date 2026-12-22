'use strict';
// Eclipse (or-b1 redraw, 2026-12-22). A field of standing corn at noon. She draws her open hand down over the field -> the sun has gone black, and its shadow comes across the corn with a sharp curved edge -> it goes over three foes wading toward her: two are in the dark, only their edges lit, the last is half gone,
// gold still on its back. Anchor: the black sun and the shadow's edge. Layers: sky, sun -> field -> foes far to near, corn between -> her -> near corn.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), Y = require('../parts_x2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_eclipse', { land: [560, 116] }), sun = [566, 112], pale = '#d0ccff'; N.cornNoon(C, { sun }); N.corn(C, -20, 1140, 336, 384, 560, { seed: 3, k0: 0.24, k1: 0.5 });
  { const M = Y.foe(C, [[664, 580], [666, 480], [660, 410], [650, 346], [642, 310]], 0.64, 1, { L: sun, lit: pale, eyes: 'wide', seed: 7, head: -14, rimW: 3.4, glow: 0.12, shadow: false }); M.sword([688, 360], [736, 396], [752, 338], -80, 112, 8); M.arm([628, 366], [590, 420], [574, 368], 'open'); }
  N.corn(C, 340, 1140, 440, 474, 200, { seed: 5, k0: 0.6, k1: 0.8 });
  { const M = Y.foe(C, [[400, 700], [404, 580], [400, 470], [388, 370], [378, 316]], 0.88, 1, { L: sun, lit: pale, eyes: 'wide', seed: 4, head: 2, rimW: 4, glow: 0.12, shadow: false }); M.axe([436, 392], [500, 424], [506, 336], -98, 96, 50, 1, 80); M.arm([350, 392], [316, 470], [366, 520], null); }
  N.corn(C, 196, 1140, 520, 556, 190, { seed: 6, k0: 0.9, k1: 1.1 });
  // the last one, the shadow's edge across it
  { const M = Y.foe(C, [[96, 800], [102, 660], [110, 520], [122, 400], [136, 336]], 1.06, 1, { L: [-120, 380], lit: '#ffd070', eyes: 'wide', seed: 5, head: -10, rimW: 5, glow: 0.42, shadow: false }); M.arm([176, 424], [250, 470], [262, 372], 'open', true); M.cleaver([58, 420], [-6, 350], [30, 250], -80, -1, 0.95); }
  const o = { at: [950, 540], scale: 1.4, mirror: true }, R = O.orac(C, 'oracle', { torso: 4, head: -4 }, o, { n: [764, 470], f: [812, 336], open: 'nf', wn: 14, wf: 10, sp: 0.6, cu: 0.12 }); K.lit(C, () => R.draw(), { dx: 6, dy: 6, rim: '#d8d4ff' });
  N.corn(C, -20, 1140, 584, 640, 250, { seed: 8, k0: 1.2, k1: 1.8 });
  return C.svg();
};
