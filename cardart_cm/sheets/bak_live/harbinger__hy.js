'use strict';
// Harbinger (hx-J 2026-12-22). A long road over drowned fields to a village, the end of the day. She comes along it at the head of a wall of storm that leans over her, her lantern carried low -> the foe on the road before the first houses has turned to face it and gives back a step -> behind it, house by house as the storm comes on, the lights of the village go out.
// Anchor: the storm's front over the small figure. Layers: sky, fields, road -> village -> storm -> foe -> her -> lantern, fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), B2 = require('../parts_bm2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('harbinger', { land: [700, 380] }), lit = '#ffd890', D = J.longDike(C); D.village(956, 60); J.stormWall(C, 520);
  { const x = 706, y = D.roadY(x) + 6; H.shade(C, x, y, 64, 7); const q = (a, b) => [x + a, y + b], M = Y.foe(C, [q(0, 0), q(4, -52), q(8, -104), q(12, -150), q(8, -176)], 0.46, -1, { L: [980, 330], lit, eyes: 'wide', seed: 5, rimW: 3.2, alw: 3, head: -8, shadow: false }); J.up(C, M, q(0, -136), q(-46, -112), q(-52, -160), true); M.sword(q(28, -132), q(60, -104), q(76, -132), -62, 74, 6); }
  const x = 318, y = D.roadY(x) + 4, s = 0.8, o = { at: [x, y - 184 * s], scale: s, hide: ['pin', 'poppet'] }, g = [x + 82, y - 128], R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 10, head: -4, skirt: -8 }, o, { n: g, f: [x + 122, y - 224], feet: { n: [x + 42, y - 6], f: [x - 46, y] } }, { back: 26 }); H.shade(C, x, y + 4, 130, 10); J.litClean(C, R, { dx: -7, dy: 4, rim: lit });
  { const b = [x + 122, y - 224]; J.smallBell(C, b, 34, 0.8); R.top(['hand_f']); J.smallBell(C, b, 34, 0.8, 1); }
  B2.lantern(C, [g[0] + 4, g[1] + 8], -7, 0.66); R.top(['hand_n']);
  return C.svg();
};
