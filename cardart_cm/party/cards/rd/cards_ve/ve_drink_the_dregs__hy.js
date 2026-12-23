'use strict';
// Dregs. A great hall long after the feast, candles burnt to stumps: five emptied cups lie along the table, on each one's lip the last drop of another course; he tips the sixth to his mouth.
// Anchor: the cup at his lips. Layers: hall -> him -> table, cups, drops, stumps -> his near hand.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_drink_the_dregs', { land: [640, 200] }); B.feastHall(C, {}); const y0 = 462, y1 = 540;
  const pose = { torso: -4, head: -16 }, o = { at: [900, 540], scale: 1.14, mirror: true, lit: { dx: 7, rim: '#ffe4b0' } }, R0 = M.monk(C, pose, o, {}), m = R0.mouth(), a = 118, gk = 0.95, c = [m[0] - 52, m[1] - 22];
  const R = M.monk(C, pose, o, { n: { to: [822, 476], open: true, view: 'back', point: 176, bend: 1, drop: 40, len: 1.05 }, f: { to: [m[0] - 74, m[1] - 34], grip: a - 90, bend: 1, view: 'palm', drop: 50 } });
  PV.halo(C, [m[0], m[1] + 30], 260, 0.4, '#ffe0b0'); V.bright(C, 1.12, () => R.draw({ near: false }));
  const g = B.goblet(C, c, a, gk, 'gilt', { sh: false }); void g; V.bright(C, 1.12, () => R.top('f', ['hand']));
  B.clothTable(C, -30, 1150, y0, y1, 30, 110, { col: '#8a342c', dark: '#3a100e', lite: '#c46a50', hem: '#d8a840' });
  const cups = [[96, 474, 98, 'pewter', 'fire'], [236, 500, -104, 'wood', 'water'], [376, 470, 104, 'silver', 'frost'], [520, 500, -98, 'clay', 'lightning'], [650, 472, 100, 'silver', 'toxin']];
  for (const [x, y, t, k, co] of cups) { const q = B.goblet(C, [x, y], t, 1.0, k), l = q.lip(t > 0 ? 1 : -1); B.dreg(C, [l[0] + (t > 0 ? 3 : -3), l[1] - 1], 9.5, co); }
  B.candle(C, [728, 500], 0.8, { burnt: 0.86 });
  V.bright(C, 1.12, () => R.top('n'));
  return C.svg(); };
