'use strict';
// Dregs. A great hall long after the feast, candles burnt to stumps: five emptied cups lie along the table, on each one's lip the last drop of another course; he tips the sixth to his mouth.
// Anchor: the cup at his lips. Layers: hall -> him -> table, cups, drops, stumps -> his near hand.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_drink_the_dregs', { land: [640, 200] }); B.feastHall(C, {}); const y0 = 462, y1 = 540;
  const pose = { torso: -4, head: -20 }, o = { at: [900, 540], scale: 1.14, mirror: true, lit: { dx: 7, rim: '#ffe4b0' } }, R0 = M.monk(C, pose, o, {}), m = R0.mouth(), a = 82, gk = 0.92, u = a * Math.PI / 180, c = [m[0] + 2 - (35 * Math.cos(u) + 56 * Math.sin(u)) * gk, m[1] + 5 - (35 * Math.sin(u) - 56 * Math.cos(u)) * gk];
  const R = M.monk(C, pose, o, { n: { to: [822, 476], open: true, view: 'back', point: 176, bend: 1, drop: 40, len: 1.05 }, f: { to: [c[0] - 26 * gk * Math.sin(u), c[1] + 26 * gk * Math.cos(u)], grip: a - 90, bend: 1, view: 'palm', drop: 50 } });
  PV.halo(C, [m[0], m[1] + 30], 260, 0.4, '#ffe0b0'); V.bright(C, 1.12, () => R.draw({ near: false }));
  const g = B.goblet(C, c, a, gk, 'gilt', { sh: false }), gl = g.lip(1); B.dreg(C, [gl[0] - 7, gl[1] - 2], 9.5, 'void'); V.bright(C, 1.12, () => R.top('f', ['hand']));
  B.clothTable(C, -30, 1150, y0, y1, 30, 110, { col: '#8a342c', dark: '#3a100e', lite: '#c46a50', hem: '#d8a840' });
  const cups = [[96, 480, 87, 'pewter', 'fire'], [236, 500, -80, 'wood', 'water'], [346, 478, 85, 'silver', 'frost'], [508, 502, -86, 'clay', 'lightning'], [626, 478, 85, 'silver', 'toxin']];
  for (const [x, y, t, k, co] of cups) { const q = B.goblet(C, [x, y], t, 1.0, k), l = q.lip(t > 0 ? 1 : -1); B.dreg(C, [l[0] + (t > 0 ? 3 : -3), l[1] - 1], 13, co); }
  B.candle(C, [742, 506], 0.8, { burnt: 0.86 });
  V.bright(C, 1.12, () => R.top('n'));
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
