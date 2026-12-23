'use strict';
// Brazier. Before a town gate in the snow he holds the Bulwark's frozen gauntlets between his two bare palms over a great iron brazier: the ice on them runs, falls in drops and hisses on the coals.
// Anchor: the iced gauntlets between the palms. Layers: gate, snow -> brazier, coals -> Bulwark -> him -> gauntlets, frost -> his fingers over them -> drops, steam.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), E4 = require('../parts_el4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), V7 = require('../parts_ve7'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), X = require('../parts_fxb'), X2 = require('../parts_fix2'), SH = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('ve_warm_hands', { land: [560, 300] }), lit = '#ffb468'; X.gateTown(C, {}); H.snowFall(C, 120, { seed: 5 });
  const bc = [546, 540]; H.fireBasket(C, bc, 200, 40, 130, 'back', { heap: 34 });
  const g = [612, 330], wn = [446, 356], wf = [470, 292];
  const Bw = W.him(C, { torso: 6, head: 6 }, { at: [108, 640], scale: 1.42, lit: { dx: -5, rim: lit } }, { n: { to: wn, bend: 1, len: 1.3 }, f: { to: wf, bend: -1, len: 1.3 } });
  const R = M.monk(C, { torso: 8, head: 4 }, { at: [978, 640], scale: 1.42, mirror: true, lit: { dx: 5, rim: lit } }, { n: { to: [g[0] + 2, g[1] - 10], open: true, view: 'back', point: 186, bend: 1, drop: 46, curls: [0.16, 0.2, 0.26, 0.34], hand: 84 }, f: { to: [g[0] - 16, g[1] + 72], flat: true, point: 192, cup: 0.3, bend: 1, drop: 40 } });
  const PL = { kind: 'plate', col: '#7c8288', dark: '#15161a', lite: '#ffd0a0', fire: '#ffb070', spread: 0.62 }, arm = s => ({ from: M.lerp(Bw['el_' + s], Bw['wr_' + s], 0.12), w0: 74, w1: 60, col: '#868c92', dark: '#15161a', lite: '#ffd0a0', kind: 'plate', off: -30 }), cf = { w: 104 };
  SH.warmHand(C, wf, 3, 0.7, Object.assign({ seed: 5, flip: -1, sleeve: Object.assign(arm('f'), { from: [236, 372], w0: 92, w1: 62 }), cuff: cf }, PL)); X.rime(C, wf, 3, 0.7, { seed: 5, flip: -1 });
  H.crisp(C, () => X2.noFists(C, Bw, () => Bw.draw({ far: false })), { k: 1.12, w: 4 });
  H.crisp(C, () => R.draw(), { k: 1.12, w: 4 });
  // his two gauntlets held out flat, white with rime, icicles under their edges
  SH.warmHand(C, wn, 4, 0.8, Object.assign({ seed: 3, sleeve: arm('n'), cuff: cf }, PL)); X.rime(C, wn, 4, 0.8, { seed: 3 });
  X.icicles(C, [[462, 384, 30], [480, 392, 46], [500, 396, 34], [522, 392, 24], [548, 386, 30]]);
  H.crisp(C, () => { R.top('f', ['front']); R.top('n', ['hand']); }, { k: 1.12, w: 4 });
  for (const [x, y, z] of [[g[0] - 152, 470, 8], [g[0] - 40, 474, 8.5], [g[0] - 14, 440, 6.5]]) H.meltDrop(C, [x, y], z);
  F9.steamUp(C, [g[0] - 132, 512], 90, 44, { seed: 4, op: 0.5 }); F9.steamUp(C, [g[0] - 30, 516], 70, 40, { seed: 8, op: 0.5, lean: 0.4 });
  H.snowFall(C, 26, { seed: 9, big: 1.6 });
  return C.svg(); };

module.exports = require('../parts_mx').livingSkin(module.exports);
