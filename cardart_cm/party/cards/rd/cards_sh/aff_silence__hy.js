'use strict';
// The Hush (SC, 2026-12-23). The tundra of the White Silence under its black star, dusk. The Billman has gone ahead; the Elementalist, behind a drift, shouts after him with his whole body, arm out, mouth wide -> the place takes the sound: a hand's breadth from his mouth the shout breaks like thin ice, its pieces go grey and fall into the snow -> the Billman's back does not turn. Even his breath does not show.
// Wide. Anchor: the open mouth. Layers: sky, star, snow, prints -> Billman from behind -> him -> bawling jaw -> dying shout -> drift -> still snow.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), M2 = require('../parts_el2'), D = require('../parts_wo4'), X = require('../parts_sh3'), N = require('../parts_fxc'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_silence', { land: [420, 200], course: 'void' }), hz = 342;
  D.whiteSky(C, hz, { star: [742, 110, 66], seed: 25, hills: 3, cols: ['#101c38', '#34567c', '#b0cce4'] }); D.snowField(C, hz, { seed: 26, cols: ['#dcecf8', '#a8c8e0', '#5c88ac'] });
  const b = BM.bill(C, [984, 472], [970, 190], { side: 1, k: 0.4, hk: 1.5 }), nb = Object.assign({}, b, { put: () => b.shaft() }); G.shade(C, 930, 482, 86, 8, 0.55, '#0c2038'); G.shade(C, 900, 484, 30, 5, 0.6, '#0c2038'); G.shade(C, 958, 485, 30, 5, 0.6, '#0c2038');
  X.halo(C, 0, () => B2.manBack(C, [916, 284], 0.37, nb, 0.74, 0.5, { lit: '#a8c0d4', side: 1 })); N.billHead(C, b);
  N.snowRound(C, [882, 483], 28, 10, { seed: 4 }); N.snowRound(C, [958, 484], 29, 10, { seed: 6 }); N.snowRound(C, [985, 482], 15, 7, { seed: 8 });
  const s = 1.3, m = M2.mage(C, { torso: 14, head: -18 }, { at: [204, 470], scale: s, bag: false, lit: { dx: -5, dy: 4, rim: '#e8f4ff' } }, { n: { to: [486, 352], open: true, spread: 0.5, bend: 1, len: 1.25 }, f: { to: [96, 420], grip: 90, bend: 1 } });
  D.prints(C, [[470, 566], [600, 548], [730, 524], [830, 500], [890, 484]], 15, 7, 9); X.halo(C, 0.2, () => m.draw());
  G.bawl(C, [383, 202], 0.74, 22, 1, { skin: '#94745a', shade2: '#6c5240', lip: '#7c4a38' });
  X.hushed(C, [372, 224], -5, { seed: 5, y1: 556, R: [42, 70, 106, 148, 196], half: 48, w: 5.4 });
  D.snowRidge(C, [[-20, 566], [110, 548], [260, 556], [420, 580], [560, 596], [700, 640]], { seed: 6 });
  D.snowFall(C, 90, { seed: 9, big: 5 }); N.billHead(C, b);
  return C.svg(); };
