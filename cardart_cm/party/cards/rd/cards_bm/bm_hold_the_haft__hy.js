'use strict';
// Hold the Haft (bm, 2026-12-22). In front of a mill door, the wheel turning beside it. A foe brings a great cleaver down on the duelist, who is on one knee -> he has the bill crosswise over both of them in two fists -> the cleaver stops dead in the ash, chips fly -> under it the duelist is whole.
// Anchor: the cleaver's edge in the haft. Light: the open mill door behind him. Layers: mill -> foe -> duelist -> him, bill -> cleaver, foe's arm and fist -> chips.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), HX = require('../parts_hx'), { hy } = K;
module.exports = () => { const C = hy.card('bm_hold_the_haft', { land: [860, 330] }), lit = '#ffd898', L = [900, 330]; BM.millDoor(C, { door: [766, 1010, 78] });
  BM.shade(C, 230, 594, 150); BM.shade(C, 556, 590, 120); BM.shade(C, 880, 604, 160);
  const F = { L, lit, glow: 0.12, rimW: 4 }, M = Y.foe(C, [[176, 626], [186, 510], [202, 400], [238, 300], [276, 232]], 0.92, 1, { ...F, eyes: 'slit', seed: 6, head: 4, far: { el: [330, 420], wr: [388, 350], hand: 'open' } });
  U.rapier(C, [330, 566], 6, 150, { part: 'all' });
  const D = BM.duel(C, { torso: 8, head: -24, cape: 0 }, { at: [572, 494], scale: 0.72, mirror: true }, { n: [494, 424], f: [500, 372], feet: { n: [660, 570], f: [488, 570] } }, { dx: -4, lit }); D.put();
  const b = BM.bill(C, [440, 214], [1108, 70], { side: 1, k: 0.96, hk: 1.35 }), P = BM.man(C, { at: [880, 400], scale: 0.82, mirror: true, pose: { torso: 0, head: -10 }, feet: { n: [1000, 580], f: [776, 580] }, bill: b, n: 0.86, f: 0.48, lit, dx: -5, el: { n: -1, f: -1 } }); P.put();
  M.arm([268, 318], [398, 262], [450, 126], null); HX.steelCleaver(C, [466, 121], [0.99, -0.12], -1, 1.5, {}); M.grip([446, 123], -6, 1.1);
  BM.knock(C, [596, 186], 34, { dir: -40 }); W.chips(C, [570, 190], 100, 13, { spread: 150, R: 70, big: 1.1 }); return C.svg(); };
