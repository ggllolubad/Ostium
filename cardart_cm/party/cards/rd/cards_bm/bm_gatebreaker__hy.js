'use strict';
// Gatebreaker (bm-i, 2026-12-22). Before a great iron gate. A ruler in black plate, twice a man's height, has put up its gauntlet to stop him -> the bill goes straight through the palm and out at the back -> the hand's armour opens on both sides of the blade like the two leaves of a gate, and the finger plates fall one after another.
// Anchor: the open gauntlet with the blade in it. Light: the sunset through the bars. Layers: gate -> ruler -> arm, black glove -> bill -> plates -> him.
const K = require('../r2kit'), BM = require('../parts_bm'), B3 = require('../parts_bm3'), B4 = require('../parts_bm4'), B5 = require('../parts_bm5'), { hy } = K;
const clip = (C, d, fn) => B4.inside(C, d, fn);
module.exports = () => { const C = hy.card('bm_gatebreaker', { land: [560, 230] }), lit = '#ffd0a0'; B5.giantGate(C, {}); BM.shade(C, 900, 590, 150);
  const w = [466, 292], J = { hipN: [150, 640], hipF: [230, 640], waist: [170, 500], neck: [172, 256], shN: [216, 372], shF: [90, 330], kn: [150, 800], an: [150, 900], kf: [260, 800], af: [260, 900], elF: [20, 420], wrF: [-60, 330], elN: [350, 470], wrN: w, helm: [204, 178, 6], pa: 24 }, R = B3.ironRuler(C, J, 1.36, { lit }); R.back(); clip(C, 'M-20,-20H430L500,340L560,640H-20Z', () => R.front()); R.pauldron();
  const G = B5.openGauntlet(C, [w[0] + 34, w[1] - 42], -58, 1.12, 'hand', { lit }), c = G.pt(56, 0);
  const b = BM.bill(C, [1100, 420], [c[0] - 150, c[1] - 92], { side: -1, k: 0.78, hk: 1.8 }); b.put(); 
  const pl = B5.openGauntlet(C, [w[0] + 34, w[1] - 42], -58, 1.12, 'plates', { lit }).plate; pl([c[0] - 84, c[1] + 40], 150, 96, 92, '#6c727c'); pl([c[0] + 96, c[1] + 66], 20, 96, 92, '#6c727c'); 
  for (const [x, y, t, l, wd, o] of [[640, 60, -40, 58, 44, '#5c626c'], [700, 130, 10, 54, 42, '#6c727c'], [738, 226, 50, 50, 40, '#5c626c'], [664, 330, 84, 54, 40, '#6c727c'], [600, 420, 130, 50, 38, '#5c626c'], [704, 440, 40, 46, 36, '#6c727c'], [636, 540, 170, 50, 38, '#5c626c'], [548, 562, 20, 44, 34, '#6c727c']]) pl([x, y], t, l, wd, o);
  const P = BM.man(C, { at: [900, 444], scale: 0.72, mirror: true, pose: { torso: 0, head: -4 }, feet: { n: [990, 566], f: [790, 572] }, bill: b, n: 0.22, f: 0.5, lit, dx: 5, noBill: true, el: { n: -1 } }); P.put(); clip(C, 'M770,-20H1240V640H770Z', () => b.put()); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']); return C.svg(); };
