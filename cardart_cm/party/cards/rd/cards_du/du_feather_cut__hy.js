'use strict';
// Flourish (batch du-F, 2026-12-22). A stone dovecote, tier on tier of nest holes, sun coming down in shafts. A white feather was drifting between them -> his point has drawn one long easy curve down through the air, across the foe's sleeve and back, and gone through the feather on its way -> it falls in two clean halves either side of the stroke, and every dove in the place goes up round the foe.
// Anchor: the two white halves. Layers: dovecote -> far doves -> foe -> stroke -> him -> feather -> near doves.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), T = require('../parts_du6'), { hy } = K;
module.exports = () => { const C = hy.card('du_feather_cut', { land: [470, 260] }), L = [460, 0], lit = '#fff0c4'; T.dovecote(C);
  T.dove(C, [60, 120], 200, 0.8, { up: 1, seed: 3 }); T.dove(C, [392, 90], -40, 0.8, { up: -1, seed: 5, col: '#b8b4b4' }); T.dove(C, [150, 60], -120, 0.62, { up: 1, seed: 8, col: '#cfc8bc' }); 
  const M = Y.foe(C, [[214, 680], [214, 560], [220, 440], [232, 330], [238, 272]], 1.08, 1, { L, lit, eyes: 'wide', seed: 5, head: -10, rimW: 4, glow: 0.16 });
  M.cleaver([196, 366], [104, 392], [78, 280], -108, -1, 1.1); M.arm([262, 366], [340, 320], [372, 222], 'open'); BM.cut(C, [[300, 330], [322, 344], [346, 340]], 18, [[8, 40, 6]], { seed: 4 });
  const g = [712, 392], a = 164, tip = [g[0] + Math.cos(a * U.D2) * 262, g[1] + Math.sin(a * U.D2) * 262];
  B2.trail(C, [[676, 60], [560, 70], [430, 130], [352, 220], [336, 330], [400, 380], [500, 350], [590, 330], [610, 390], [540, 456], tip], 34, { op: 0.85, side: 1, pw: 0.7 });
  const o = { at: [868, 560], scale: 1.16, mirror: true, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: -4, head: 6, cape: 36, sash: 24 }, o, { n: g, f: [996, 268], feet: { n: [780, 860], f: [960, 860] } }), bb = R.bbox('hand_f'), h = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2];
  T.dag(C, h, -62, 128, { k: 1.4 }); T.steel(C, g, a, 262, { w: 11, k: 1.5, part: 'blade' }); K.lit(C, () => R.draw(), { dx: -6, dy: 5, rim: lit }); T.steel(C, g, a, 100, { k: 1.5, part: 'hilt' }); R.top(['hand_n', 'hand_f']);
  T.quill(C, [470, 340], -54, 330, 38, [0.5, 1], { seed: 4 }); T.quill(C, [470, 590], -34, 330, 38, [0, 0.5], { seed: 7, bow: 0.12 });
  T.dove(C, [96, 500], 158, 1.0, { up: 1, seed: 9 }); T.dove(C, [384, 552], -160, 0.8, { up: -1, seed: 11, col: '#a8a8b0' }); T.dove(C, [470, 60], -14, 0.7, { up: 1, seed: 13 }); return C.svg(); };
