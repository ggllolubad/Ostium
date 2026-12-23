'use strict';
// Upright. On a headland a gale lays the grass flat, bows the pines, rips a tent from its pole and throws a foe off its feet; among the stumps of a ruined colonnade he stands dead straight beside the one pillar still up.
// Anchor: him and the pillar, two uprights. Layers: sky, sea, spray -> turf, pines, stumps -> tent -> pillar -> drums -> foe blown off its feet -> him -> wind, leaves.
const K = require('../r2kit'), PV = require('../parts_pv'), E6 = require('../parts_el6'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_upright', { land: [470, 300] }), lit = '#fff0c0'; H.galeHeadland(C, {});
  H.column(C, [300, 474], 62, 118, 'broken', { seed: 5 });
  // what is left of the tent: a guy rope still pegged, a heap of canvas at the pole's foot
  { H.L(C, [[806, 156], [764, 312], [716, 474]], 7, K.INK); H.L(C, [[806, 156], [764, 312], [716, 474]], 3.4, '#d8c090'); H.P(C, H.pl([[708, 462], [718, 458], [724, 488], [716, 490]]), '#7a5a3a', H.ST(4)); H.P(C, H.S([[770, 486], [790, 452], [822, 440], [846, 446], [874, 428], [904, 450], [936, 482], [900, 494], [820, 496]], true, 0.6), '#b8a47c', H.ST(5)); H.L(C, [[800, 484], [826, 456], [852, 480]], 4, '#5a4c34', 0.7); H.L(C, [[862, 484], [880, 446], [912, 480]], 4, '#5a4c34', 0.7); }
  X.without(C, ['#d8c090', 'stroke-width="7"', 'stroke-width="7.0"'], () => H.tornTent(C, [850, 470], [806, 146], 262, {}));
  H.column(C, [634, 548], 84, 480, 'cap', { seed: 3 }); H.drum(C, [190, 552], 38, 104, 6);
  const fo = { spine: [[834, 510], [876, 480], [926, 432], [968, 386], [990, 356]], w: [132, 112, 92, 82, 42], k: 0.84, face: -1, head: 30, L: [500, 80], lit, eyes: 'wide', seed: 6, glow: 0.2, shadow: false, wind: 0, near: { el: [904, 338], wr: [846, 304], hand: 'open' }, far: { el: [1036, 300], wr: [1062, 226], hand: 'open' } };
  V.shade(C, 880, 590, 150, 12, 0.5); E6.tornHem(C, PV.cloakAt(C, fo), lit); PV.cloak(C, fo);
  const lt = { dx: 4, rim: '#e8dcb0' }, R = M.monk(C, { torso: -1, head: -3 }, { at: [448, 338], scale: 0.8, lit: lt }, { n: { to: [481, 256], open: true, view: 'back', point: -22, bend: 1, drop: 40, curls: [0.1, 0.12, 0.16, 0.2] }, f: { to: [455, 275], open: true, view: 'back', point: 204, bend: -1, drop: 34, curls: [0.1, 0.12, 0.16, 0.2] } });
  V.shade(C, 450, 592, 110, 12, 0.6); H.crisp(C, () => { R.draw(); lt.dx = 1; lt.dy = 1; lt.rim = '#8c7a5c'; R.top('f'); R.top('n', ['mouth', 'fore', 'hand', 'sleeve']); }, { k: 1.14 });
  H.windRush(C, { keep: (x, y) => x < 350 || (x > 690 && (y < 150 || y > 545)) });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
