'use strict';
// Fireside. In a panelled inn room, snow at the panes, the Duelist sits chilled through on the bench of a green tiled stove; he bends to him and lays a thick red blanket round his shoulders, and the colour comes back into the man's face.
// Anchor: the blanket on the Duelist's shoulders. Layers: room -> stove, bench -> Duelist -> blanket, his head and fist -> him, both hands on the blanket.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_hearthstone', { land: [420, 260] }), lit = '#ffc890'; C6.panelledStube(C, {});
  C6.tileStove(C, 40, 330, 72, 560, { door: 0.24 });
  // the bench along the stove's foot
  C6.timber(C, [196, 470], [486, 470], 30, { seed: 5 }); for (const x of [222, 456]) C6.timber(C, [x, 486], [x, 588], 26, { seed: x }); 
  const R = M.monk(C, { torso: 16, head: 6 }, { at: [610, 330], scale: 0.9, mirror: true, lit: { dx: 7, rim: lit } }, { n: { to: [372, 262], open: true, view: 'back', point: 194, curls: [0.3, 0.34, 0.38, 0.42], bend: 1, drop: 44, len: 1.08 }, f: { to: [470, 366], grip: -100, view: 'palm', bend: 1, drop: 30 } });
  V.shade(C, 610, 588, 120, 12, 0.6); PV.halo(C, [600, 240], 260, 0.3, '#ffc890'); V.bright(C, 1.12, () => R.draw({ near: false }), [1.04, 1, 0.93]);
  const D = BM.duel(C, { torso: 4, head: 6 }, { at: [352, 418], scale: 0.9, hide: ['rapier', 'dagger', 'cape', 'sash', 'skirt', 'sash_n', 'coat'] }, { n: [440, 356], f: [446, 330], feet: { n: [494, 572], f: [540, 564] } }, { lit, dx: -5 }); BM.shade(C, 500, 594, 90); V.clipIn(C, 'M-10,-10H1130V640H400V500H-10Z', () => D.put());
  C6.blanketRound(C, [[420, 256], [372, 226], [326, 224], [292, 254], [276, 320], [266, 400], [252, 470], [258, 520], [318, 528], [378, 512], [428, 520], [470, 500], [496, 452], [492, 420], [474, 388], [466, 362], [452, 318], [438, 280]], [340, 240], { bands: [[[240, 440], [300, 452], [380, 446], [500, 420]]], folds: [[[330, 236], [310, 320], [300, 510]], [[352, 240], [356, 330], [350, 520]], [[398, 262], [440, 318], [462, 356]], [[384, 280], [428, 340], [460, 366]], [[462, 376], [424, 430], [410, 510]], [[468, 382], [464, 430], [456, 496]]] });
  // its thick upper edge turned back round his neck
  V.P(C, C6.S([[438, 276], [404, 240], [366, 218], [326, 214], [306, 232], [318, 246], [358, 244], [392, 262], [424, 292]], true, 0.8), '#b84a38', C6.ST(5)); C6.L(C, [[318, 226], [360, 226], [398, 246], [428, 274]], 4, '#f0b090', 0.8);
  // the colour back in his cheeks
  D.top(['head']); PV.halo(C, [384, 206], 24, 0.7, '#e86a48'); PV.halo(C, [380, 200], 90, 0.35, '#ffc890');
  V.bright(C, 1.12, () => { R.top('f', ['hand']); R.top('n'); }, [1.04, 1, 0.93]);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
