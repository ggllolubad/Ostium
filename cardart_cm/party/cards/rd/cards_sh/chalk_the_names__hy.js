'use strict';
// Chalk the Names (SB, 2026-12-23). A stair of great steps going down into a tomb, his lantern on the tread above. The Pursuivant, low before the first riser, has put the company up on it in chalk, a sign for each, in a row: door, blade, bill, flask, flame, eye, bell, mirror -> he is just finishing the ninth, his own hat.
// Close. Anchor: the riser's face. Layers: stair -> lantern -> eight signs, ninth not quite closed -> chalk dust -> him from the right -> the chalk in his fingers, its tip on the brim.
const K = require('../r2kit'), P4 = require('../parts_pv4'), U = require('../parts_du2'), V3 = require('../parts_ve3'), PV = require('../parts_pv'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('chalk_the_names', { land: [404, 300] }); H.tombStair(C, { lamp: [404, 306] });
  for (const [x, y, k, a, fl] of [[104, 316, 0.46, -5, false], [986, 170, 0.32, 7, true]]) { H.shade(C, x, y + 1, 44, 7, 0.7); require('../parts_al').skull(C, [x, y - 22], k, { a, flip: fl, col: '#c8b48c', detail: false, jaw: false }); }
  H.shade(C, 410, 324, 70, 9, 0.7); H.mute(() => V3.handLantern(C, [404, 196], 1.12)); PV.halo(C, [404, 276], 170, 0.35, '#ffd080');
  const N = ['door', 'blade', 'bill', 'flask', 'flame', 'eye', 'bell', 'mirror'], y = 432, X = i => 58 + i * 82, hat = [X(8) + 10, y];
  H.chalk(C, () => { N.forEach((n, i) => H.chalkSign(C, n, [X(i), y + [2, -4, 0, 5, -2, 3, -3, 2][i]], 0.95, { w: 7.6, a: [-2, 3, 1, -3, 2, 0, -2, 1][i] })); H.chalkSign(C, 'hat', hat, 1.0, { w: 7.6, part: 0.8 }); });
  const r = H.rng(7); for (let i = 0; i < 46; i++) H.el(C, hat[0] - 34 + r() * 90, hat[1] + 18 + Math.pow(r(), 0.8) * 78, 0.8 + r() * 1.8, 0.8 + r() * 1.5, '#fbf2dc', 0.3 + r() * 0.45); H.el(C, hat[0] + 26, 526, 46, 5, '#fbf2dc', 0.35, H.lb(C, 3));
  const tip = [hat[0] + 38, hat[1] + 18], at = [1074, 690], s = 1.36, rim = '#ffd090', hand = [tip[0] + 46, tip[1] - 12];
  const stick = () => { H.line(C, [tip, [tip[0] + 64, tip[1] - 17]], 14, '#120c0a', 1, 0); H.line(C, [tip, [tip[0] + 64, tip[1] - 17]], 9, '#fbf4e4', 1, 0); };
  const pose = U.fit(C, 'pursuivant', { torso: 15, head: 8 }, { at, scale: s, mirror: true }, {}).pose;
  const M = P4.man(C, pose, { at, scale: s, mirror: true, lit: { dx: 6, dy: 2, rim } }, { f: { to: hand, hand: 'fist', grip: 165 }, n: { to: [940, 566], hand: 'fist' }, mid: h => { h.arm('n'); h.back('f'); h.card(() => stick()); h.hand('f'); h.back('n'); h.hand('n'); } });
  H.shade(C, hand[0] + 4, hand[1] + 26, 60, 26, 0.45); H.dimmed(C, 1.25, () => H.glow(C, 0.14, () => M.put()));
  return C.svg(); };
