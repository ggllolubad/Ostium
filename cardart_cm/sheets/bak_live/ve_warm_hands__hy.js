'use strict';
// Brazier. Before a town gate in the snow he holds the Bulwark's frozen gauntlets between his two bare palms over a great iron brazier: the ice on them runs, falls in drops and hisses on the coals.
// Anchor: the iced gauntlets between the palms. Layers: gate, snow -> brazier, coals -> Bulwark -> him -> gauntlets, frost -> his fingers over them -> drops, steam.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), E4 = require('../parts_el4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), V7 = require('../parts_ve7'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), { hy } = K;
module.exports = () => { const C = hy.card('ve_warm_hands', { land: [560, 300] }), lit = '#ffb468'; H.snowGate(C, {}); H.snowFall(C, 120, { seed: 5 });
  const bc = [546, 540]; H.fireBasket(C, bc, 200, 40, 130, 'back', { heap: 34 });
  const g = [592, 326];
  const Bw = W.him(C, { torso: 6, head: 6 }, { at: [176, 640], scale: 1.42, lit: { dx: -5, rim: lit } }, { n: { to: [g[0] - 14, g[1] + 4], grip: -84, bend: 1, len: 1.36 }, f: { to: [g[0] + 52, g[1] - 8], grip: -84, bend: 1, len: 1.3 } });
  const R = M.monk(C, { torso: 8, head: 4 }, { at: [962, 640], scale: 1.42, mirror: true, lit: { dx: 5, rim: lit } }, { n: { to: [g[0] + 14, g[1] - 12], open: true, view: 'back', point: 186, bend: 1, drop: 46, curls: [0.16, 0.2, 0.26, 0.34], hand: 84 }, f: { to: [g[0] + 26, g[1] + 52], flat: true, point: 206, cup: 0.3, bend: 1, drop: 40 } });
  H.crisp(C, () => Bw.draw(), { k: 1.12, w: 4 });
  H.crisp(C, () => R.draw(), { k: 1.12, w: 4 });
  V7.iceHang(C, [[g[0] - 96, g[1] + 34, 44], [g[0] - 74, g[1] + 30, 60], [g[0] - 54, g[1] + 28, 40], [g[0] - 126, g[1] + 44, 40], [g[0] - 28, g[1] + 26, 34]]);
  const gl = () => { Bw.top('f', ['fore', 'hand']); Bw.top('n', ['fore', 'hand']); }; H.crisp(C, gl, { k: 1.1, w: 4 });
  E4.onFig(C, gl, () => { C.raw(`<rect x="300" y="180" width="360" height="260" fill="${V.grad(C, [[0, '#a8d4f0', 0], [0.4, '#a8d4f0', 0.4], [1, '#c4e6fa', 0.5]], { x1: 340, x2: 600, y1: 0, y2: 0 })}"/>`); V7.frostPlates(C, [[g[0] - 186, g[1] + 78, 18], [g[0] - 130, g[1] + 84, 14], [g[0] - 60, g[1] - 2, 20], [g[0] - 30, g[1] - 34, 17], [g[0] + 10, g[1] - 36, 15], [g[0] + 54, g[1] - 40, 16], [g[0] - 78, g[1] - 14, 18], [g[0] - 122, g[1] + 4, 15], [g[0] - 160, g[1] + 24, 14], [g[0] - 44, g[1] + 22, 12], [g[0] - 104, g[1] + 40, 13], [g[0] + 40, g[1] + 6, 10]]); }, { blend: 'normal', op: 0.92 });
  V7.iceHang(C, [[394, 428, 34], [414, 430, 50], [434, 431, 30], [476, 428, 24], [502, 440, 28]]);
  H.crisp(C, () => { R.top('f', ['front']); R.top('n', ['hand']); }, { k: 1.12, w: 4 });
  for (const [x, y, z] of [[g[0] - 152, 470, 8], [g[0] - 40, 474, 8.5], [g[0] - 14, 440, 6.5]]) H.meltDrop(C, [x, y], z);
  F9.steamUp(C, [g[0] - 132, 512], 90, 44, { seed: 4, op: 0.5 }); F9.steamUp(C, [g[0] - 30, 516], 70, 40, { seed: 8, op: 0.5, lean: 0.4 });
  H.snowFall(C, 26, { seed: 9, big: 1.6 });
  return C.svg(); };
