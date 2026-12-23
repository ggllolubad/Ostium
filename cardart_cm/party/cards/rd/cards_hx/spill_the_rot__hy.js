'use strict';
// Unburden (spill_the_rot; hx-c K, 2026-12-22). A pale stone quarry by day. Up on the cut ledge she has just heaved off the great tar-black bundle of everything she carried (boils, bruises, blood) -> she stands straight for the first time, hands still out after it, black strings off her fingers -> it has come down on the armed foe below, who folds under its weight, one hand pushing at it, one on the ground, its cleaver knocked away.
// Anchor: the bundle. Layers: quarry, ledge -> her -> clots in the air -> foe -> bundle on its back -> its near arm over the bundle -> cleaver.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), O = require('../parts_or2'), HX = require('../parts_hx'), Z = require('../parts_hx5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('spill_the_rot', { land: [780, 380] }), lit = '#fff2cc'; Z.quarryEdge(C, { x1: 430, y0: 384 });
  Z.shade(C, 240, 386, 130, 9, 0.5); const o = { at: [226, 262], scale: 0.68, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, gn = [352, 232], gf = [376, 180], R = U.fit(C, 'hexweaver', { torso: -3, head: -8, skirt: 14 }, o, { n: gn, f: gf, feet: { n: [170, 378], f: [300, 378] } }); K.lit(C, () => { R.draw(); O.palm(C, gf, -28, 0.92, { skin: '#a88464', spread: 0.6, curl: 0.12 }); O.palm(C, gn, 6, 0.98, { skin: '#a88464', spread: 0.6, curl: 0.12, flip: true }); }, { dx: 6, dy: 4, rim: lit });
  Z.tarDrops(C, [[436, 206], [540, 190], [650, 206], [730, 250]], 15, [5, 17], { seed: 8, sp: 24 });
  Z.shade(C, 560, 572, 64, 8, 0.6); HX.steelCleaver(C, [600, 566], [-0.97, 0.05], 1, 0.7, {});
  C.raw('<g transform="translate(8,-14)">');
  Z.shade(C, 806, 598, 210, 18, 0.7); Z.tarBundle(C, [868, 322], 150, 120, 9, { straps: [[-0.62, -0.6, -128, -22, 26], [0.84, 0.3, 62, 118, -10]] });
  const M = Y.foe(C, [[826, 602], [834, 556], [822, 506], [794, 462], [770, 432]], 0.68, -1, { L: [420, 160], lit, eyes: 'wide', head: 2, seed: 5, rimW: 3.8, alw: 3.4 });
  for (const [x, y, l, w, dx] of [[838, 418, 78, 26, 8], [868, 412, 120, 22, 2], [806, 414, 44, 18, 4]]) C.raw(`<ellipse cx="${x}" cy="${y - 15}" rx="${w * 1.2}" ry="13" fill="#0e0a0b"/>`);
  for (const [x, y, l, w, dx] of [[838, 418, 78, 26, 8], [868, 412, 120, 22, 2], [806, 414, 44, 18, 4]]) A.runTo(C, [[x, y - 16], [x + dx * 0.6, y + l * 0.5], [x + dx, y + l]], w, w * 0.36, { col: '#0e0a0b', rim: '#040203', lite: '#c8b8b4', bead: 1.5, lw: 3, seed: x });
  M.arm([846, 470], [936, 500], [948, 420], 'open', true); M.arm([784, 472], [702, 520], [688, 560], 'open', false);
  C.raw('</g>');
  for (const [p, q, w] of [[[404, 170], [452, 186], 3], [[388, 226], [430, 250], 3.4]]) { X.line(C, [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 9], q], w, '#0e0a0b'); C.raw(`<circle cx="${q[0]}" cy="${q[1] + 2}" r="5" fill="#0e0a0b"/>`); }
  return C.svg();
};
