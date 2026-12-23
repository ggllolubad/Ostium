'use strict';
// Fresh Towel (WA, 2026-12-23). A bench by the wall of the baths, a pile of clean towels on it. The Elementalist has come in alight: fire runs down his arm from the shoulder -> the Vessel has laid a clean towel over that shoulder and holds it there with both hands -> the fire goes up into the linen: on his arm it sinks to thin threads, and the towel's woven border turns to embers.
// Close. Anchor: the shoulder. Layers: hall, bench -> Vessel (his far hand) -> Elementalist -> his fire -> towel -> Vessel's near arm and hand.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), A2 = require('../parts_al2'), M2 = require('../parts_el2'), VE = require('../parts_ve4'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_baths_fresh_towel', { land: [340, 440], course: 'fire' });
  const c = G.baths(C, { v: [760, 250], H: 1.55, F: 640, zb: 4.6, xl: -4.6, xr: 2.6, win: [0.9, 0.85], pil: [-3.6, -1.35, 2.3], L: [-1, 1.4, 2.4], rose: '#f09c98', amb: 0.3 }); G.bench(C, c, -4.4, 2.5, 4.05);
  const lit = { dx: -5, dy: 4, rim: '#ffc890' };
  G.towelPile(C, c, 1.36, 4.16, 0.48, 3, { w: 0.66, h: 0.17 });
  const v = VE.monk(C, { torso: 11, head: 16 }, { at: [812, 650], scale: 1.56, mirror: true, legs: null, lit }, { n: { to: [444, 366], bend: 1, open: true, view: 'back', point: 190 }, f: { to: [470, 474], bend: 1, grip: -78, view: 'palm' } });
  const m = M2.mage(C, { torso: -4, head: 2 }, { at: [330, 646], scale: 1.62, legs: null, lit: { ...lit, dx: 5 } }, { n: { to: [500, 576], grip: 30 }, f: { to: [560, 590], grip: 30 } });
  v.draw({ near: false }); m.draw(); m.eye(); const S = m.sh_n, P = (x, y) => [S[0] + x * 1.12, S[1] + y * 1.12];
  // what is left of the fire: it climbs from his sleeve up under the linen
  A2.tornFire(C, [A.ribD([P(-74, 176), P(-30, 206), P(20, 200), P(70, 214), P(112, 226)], [3, 10, 13, 10, 2], 40, 0.3, 4), A2.tongue(P(-56, 192), -88, 110, 20, 12, 2), A2.tongue(P(-16, 210), -96, 130, 26, -16, 3), A2.tongue(P(32, 206), -84, 130, 24, 12, 4), A2.tongue(P(74, 216), -100, 120, 20, -12, 5), A2.tongue(P(104, 224), -106, 90, 12, 10, 6)], [], { seed: 5, warp: 30, r: [5, 12, 20], eat: 0.5, glow: 0.8 });
  G.towel(C, [P(-88, 2), P(-52, -44), P(4, -62), P(58, -46), P(90, -6)], [P(-98, 112), P(-58, 122), P(-22, 110), P(26, 128), P(66, 118), P(106, 134)], { hot: 1, folds: [[0.16, 0.05, 12], [0.4, 0.22, 30], [0.52, 0.62, 11], [0.86, 0.7, 24], [0.9, 0.95, 12]] });
  v.top('f', ['hand']); v.top('n');
  return C.svg(); };
