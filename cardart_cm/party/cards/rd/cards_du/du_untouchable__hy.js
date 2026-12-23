'use strict';
// Sidestep (batch du-b2, 2026-12-22; restaged by helper E, same day). A narrow bridge high over a valley at dusk. Three armed foes strike at once at where he stood -> he has stepped across, one foot over the other, upright and turned, sash and cape still trailing the way he came -> all three blades cut empty air and the foes tip after their own weight.
// Anchor: his crossed feet, clear sky round each blade. Layers: valley, bridge -> far foe -> left and right foes -> him -> blade.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), B2 = require('../parts_bm2'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_untouchable', { land: [560, 280] }), L = [560, 200], lit = '#ffdcb0'; T.highBridge(C, { y: 536 });
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L, lit, eyes: 'wide', glow: 0.12, rimW: 4 }, o));
  // the middle foe, axe already swung through and down on the far side of him; the left one's high cut gone past over the empty place; the right one's sword low and spent
  B2.swish(C, [170, 336], 392, 392, -70, -36, 34, { op: 0.42 }); B2.swish(C, [800, 246], 236, 236, -160, -72, 34, { op: 0.42 }); B2.swish(C, [1010, 350], 306, 306, 184, 137, 50, { op: 0.5 });
  const M3 = F([[806, 524], [806, 440], [802, 356], [790, 276], [776, 230]], 0.66, -1, { seed: 7, head: 2, far: { el: [856, 210], wr: [834, 118], hand: 'none' } }); W.battleAxe(C, [812, 164], [882, 22], { sd: 1, W: 66 }); M3.grip([834, 118], -64);
  const M1 = F([[66, 590], [80, 490], [110, 392], [160, 306], [198, 256]], 0.84, 1, { seed: 3, head: 4 });
  const M2 = F([[1096, 590], [1084, 490], [1056, 392], [1010, 312], [972, 266]], 0.84, -1, { seed: 5, head: 8 });
  const o = { at: [560, 336], scale: 0.86, hide: ['rapier', 'dagger'] }, g = [650, 262], fa = [440, 300]; U.feetShadow(C, [520, 660], 570, 0.8);
  const R = U.fit(C, 'duelist', { torso: 1, head: 2, cape: 26, sash: 46 }, o, { n: g, f: fa, feet: { n: [648, 548], f: [506, 532] }, heel: { f: 30 } });
  K.lit(C, () => R.draw(), { dx: 4, dy: 6, rim: '#ffdcb0' }); U.rapier(C, g, -84, 226, { k: 1.45 }); R.top(['hand_n']);
  M1.sword([170, 336], [282, 322], [352, 214], -36, 176, 12); M2.sword([1010, 350], [1000, 446], [932, 432], 138, 196, 12);
  return C.svg();
};
