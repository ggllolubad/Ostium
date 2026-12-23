'use strict';
// Whipping Boy (hx-b3 2026-12-22; second try: no field, nobody stooping). A farmyard in plain daylight, a rug over the washing line. She has taken the carpet-beater to the old straw scarecrow (sack face, blue coat, felt hat) propped against the well -> its side gives way, straw flies -> at the yard gate the armed foe that was coming in stops upright, a hand to the same side: its own robe has split there and straw is bursting out of it.
// Anchor: the scarecrow. Layers: yard, gate -> foe, split -> well -> scarecrow -> her -> beater -> straw -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), HX = require('../parts_hx'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('whipping_boy', { land: [480, 330] }), L = [420, 60], lit = '#fff4d0'; H.farmYard(C, { gate: [22, 250], rug: [-400, -300] });
  const p = [186, 520], k = 0.86, q = (x, y) => [p[0] + x * k, p[1] + y * k]; H.shade(C, p[0], p[1], 100 * k); HS.foeP(C, [q(0, 0), q(0, -110), q(-2, -200), q(-6, -268), q(-2, -306)], k, 1, { L: [420, 60], lit: '#fff4d0', eyes: 'wide', seed: 5, head: -4, rimW: 3.6, alw: 3.4 }, M => { HR.cleaverArm(C, M, k, q(-50, -244), q(-128, -178), q(-140, -262), -112, -1, 0.95); M.arm(q(38, -236), q(112, -190), q(126, -286), 'open'); }); HR.strawBurst(C, q(6, -176), k * 0.98, { dir: -14, seed: 9 });
  H.wellRing(C, [352, 566], 92, 92);
  H.shade(C, 500, 604, 110); HR.scarecrow2(C, [498, 610], 1.1, { lean: -9 });
  const o = { at: [852, 428], scale: 1.16, mirror: true, hide: ['pin', 'poppet'] }, gf = [668, 350], gn = [726, 368]; H.shade(C, 850, 610, 180); const R = U.fit(C, 'hexweaver', { torso: 18, head: 2, skirt: 22 }, o, { n: gn, f: gf, feet: { n: [760, 604], f: [980, 600] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit, solid: 1 });
  H.carpetBeater(C, gn, [556, 326], 76); { const hp = [512, 316]; O.knockLines(C, hp, 12, 5); PV.halo(C, hp, 90, 0.5, '#fff0c0'); for (let i = 0; i < 34; i++) { const a = (118 + (i * 47) % 200), d = 30 + (i * 61) % 150; if ((i % 5 === 0 && d < 60) || (hp[0] + Math.cos(a * Math.PI / 180) * d * 1.1 < 484 && hp[1] + Math.sin(a * Math.PI / 180) * d < 292)) continue; H.straw(C, [hp[0] + Math.cos(a * Math.PI / 180) * d * 1.1, hp[1] + Math.sin(a * Math.PI / 180) * d * 0.9 - 10], a + ((i * 29) % 70) - 35, 22 + (i * 13) % 26, 3.6); } }
  R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
