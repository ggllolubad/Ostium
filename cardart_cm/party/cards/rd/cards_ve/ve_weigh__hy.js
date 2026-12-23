'use strict';
// Weigh (repair 2026-12-23). A dyer's loft, forenoon: he holds a hand balance up by its ring in his far fist -> in one pan lies a heap of fire, in the other a heap of ice -> the beam hangs dead level; his near palm lies under the near pan, where he has just put the last grain.
// Anchor: the far fist, the balance hangs from it. Layers: loft -> him -> balance -> fist over the ring -> near palm under the pan.
const K = require('../r2kit'), PV = require('../parts_pv'), EL = require('../parts_el2'), VS = require('../parts_vs'), M = require('../parts_ve4'), B = require('../parts_ve5'), H = require('../parts_ve11'), Z = require('../parts_ve12'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_weigh', { land: [640, 260] }); Z.dyeLoft(C, { skip: [2, 3, 5, 6] });
  const fs = [676, 178], top = [676, 234], bal = { beam: 270, drop: 90, hang: 144, rx: 66 }, pn = [top[0] - 135, top[1] + 90 + 144], lt = { dx: 5, rim: '#ffe8c0' };
  const R = M.monk(C, { torso: 4, head: 4 }, { at: [322, 610], scale: 1.32, lit: lt }, { f: { to: fs, grip: -88, bend: 1, len: 1.16, drop: 46 }, n: { to: [pn[0] + 2, pn[1] + 41], flat: true, point: -4, cup: 0.4, bend: 1, drop: 46 } });
  H.crisp(C, () => R.draw(), { k: 1.12, tint: [1.04, 1, 0.95], w: 4 });
  VS.balance(C, top, Object.assign({}, bal, { fill: (C2, p, i) => { const [x, y] = p.c; if (i === 0) { PV.halo(C2, [x, y - 20], 90, 0.8, '#ff9a3a'); PV.flames(C2, [[-22, -98, 48, 17], [-7, -88, 80, 22], [10, -94, 64, 20], [24, -80, 44, 16]].map(([d, a, l, w], j) => ({ b: [x + d, y - 2], a, L: l, w, s: j % 2 ? 4 : -4, ph: j })), {}); Z.embers(C2, [x, y + 6], 92, 20, { seed: 5, size: 15, glow: 0 }); } else { PV.halo(C2, [x, y - 20], 90, 0.6, '#bfe8ff'); for (const [d, e, a, l, w] of [[2, -26, -86, 40, 26], [-20, -14, -118, 36, 24], [24, -14, -62, 36, 24], [-38, -2, -160, 30, 20], [40, -2, -20, 30, 20], [-14, 0, -100, 36, 28], [14, 2, -74, 34, 28], [0, 8, -10, 40, 20]]) EL.chunk(C2, [x + d, y + e + 2], a, l, w, { seed: d + 50 }); } } }));
  X.strapLoop(C, [fs[0] + 1, fs[1] - 50], [top[0], top[1] + 14]); H.crisp(C, () => R.top('f', ['hand']), { k: 1.12, tint: [1.04, 1, 0.95], w: 3 }); H.crisp(C, () => R.top('n', ['hand']), { k: 1.12, tint: [1.04, 1, 0.95], w: 3 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
