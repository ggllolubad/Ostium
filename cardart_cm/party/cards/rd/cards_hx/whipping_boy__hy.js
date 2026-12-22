'use strict';
// Whipping Boy (hx-b3 2026-12-22). A ploughed field at the end of an autumn day. With both hands she lays a cane carpet-beater into the farm's old scarecrow (sack face, blue coat, felt hat) -> its side caves in, straw flies -> and far off across the furrows the armed foe that was coming doubles up on the same side at the same instant, its cleaver dropping.
// Anchor: the scarecrow. Layers: field -> foe -> scarecrow -> her -> beater -> straw -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), HX = require('../parts_hx'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('whipping_boy', { land: [480, 330] }), L = [520, 300], lit = '#ffd090'; H.autumnField(C);
  const p = [178, 506], k = 0.62, q = (x, y) => [p[0] + x * k, p[1] + y * k]; H.shade(C, p[0], p[1], 90 * k); const M = Y.foe(C, [q(10, 0), q(20, -110), q(6, -200), q(-34, -270), q(-76, -314)], k, -1, { L, lit, eyes: 'wide', seed: 5, head: 10, rimW: 3, alw: 3 }); M.arm(q(-50, -236), q(-110, -150), q(-30, -132), 'open', true); M.arm(q(0, -246), q(76, -176), q(20, -118), 'open', false); HX.steelCleaver(C, q(-190, -90), [-0.5, 0.86], 1, 0.62, {});
  H.shade(C, 460, 604, 110); const S = H.scarecrow(C, [452, 610], 1.16, { lean: -8 });
  const o = { at: [852, 428], scale: 1.16, mirror: true, hide: ['pin', 'poppet'] }, gf = [668, 350], gn = [726, 368]; H.shade(C, 850, 610, 180); const R = U.fit(C, 'hexweaver', { torso: 18, head: 2, skirt: 22 }, o, { n: gn, f: gf, feet: { n: [760, 604], f: [980, 600] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  H.carpetBeater(C, gn, [540, 326], 76); { const hp = [496, 316]; O.knockLines(C, hp, 12, 5); PV.halo(C, hp, 90, 0.5, '#fff0c0'); for (let i = 0; i < 34; i++) { const a = (118 + (i * 47) % 200), d = 30 + (i * 61) % 150; if ((i % 5 === 0 && d < 60) || (hp[0] + Math.cos(a * Math.PI / 180) * d * 1.1 < 464 && hp[1] + Math.sin(a * Math.PI / 180) * d < 292)) continue; H.straw(C, [hp[0] + Math.cos(a * Math.PI / 180) * d * 1.1, hp[1] + Math.sin(a * Math.PI / 180) * d * 0.9 - 10], a + ((i * 29) % 70) - 35, 22 + (i * 13) % 26, 3.6); } }
  R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
