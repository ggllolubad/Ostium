'use strict';
// Lens Glare (SE, 2026-12-23). The lamp gallery of the wreckers' light, a storm behind the panes. The great lens has swung round on the Oracle and fills half the picture with white -> she throws up the hand with her cards in it against the light -> hand and cards are burnt out: nothing is left of them but their outlines; one card has jumped out of her fingers and is lost behind her.
// Close. Anchor: her raised fist. Layers: storm, panes -> lens -> her -> fan, fist -> the light over all -> hand and cards again, burnt out -> lost card.
const K = require('../r2kit'), Q = require('../parts_or4'), X = require('../parts_sh4'), { hy } = K;
module.exports = () => { const C = hy.card('t_coast_glare', { land: [300, 300] }), l = X.lampGallery(C), s = 1.66, at = [910, 692], fist = [664, 344];
  const R = Q.seer(C, { at, scale: s, mirror: true, torso: -6, head: -8, lit: { dx: 7, dy: 3, rim: '#fffdf0' } }, { n: { to: fist, hand: 'fist', a: 20 }, f: { to: [856, 866], hand: 'open' } });
  const base = [fist[0] - 2, fist[1] + 30], fan = [[-34, 'moon'], [-14, 'eye'], [7, 'tower'], [29, 'key']], cards = () => { for (const [a, k] of fan) { const t = (a - 90) * X.D2, d = 122; X.fateCard(C, [base[0] + Math.cos(t) * d, base[1] + Math.sin(t) * d], a, 104, k, { w2: 4 }); } };
  X.halo(C, 0.3, () => R.draw({ mid: cards })); l.burn();
  X.burnt(C, [fist[0] - 60, fist[1] - 40], 330, () => R.draw({ mid: cards }));
  X.burnt(C, fist, 120, () => R.over('n', ['index', 'middle', 'ring', 'little', 'palm', 'thumb']), { hold: 0.7, tab: [-0.2, -0.1, 0, 0.05, 0.3, 0.8, 1, 1, 1] });
  X.fateCard(C, [846, 92], 40, 88, 'star', { w2: 3.6 });
  return C.svg().replace('filter="url(#gStain)" opacity="0.4"', 'filter="url(#gStain)" opacity="0.06"'); }; // the house stain would cloud the white lens
