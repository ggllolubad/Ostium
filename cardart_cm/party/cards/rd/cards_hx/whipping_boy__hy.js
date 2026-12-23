'use strict';
// Whipping Boy (hx-b3 2026-12-22; second try: no field, nobody stooping). A farmyard in plain daylight, a rug over the washing line. She has taken the carpet-beater to the old straw scarecrow (sack face, blue coat, felt hat) propped against the well -> its side gives way, straw flies -> at the yard gate the armed foe that was coming in stops upright, a hand to the same side: its own robe has split there and straw is bursting out of it.
// Anchor: the scarecrow. Layers: yard, gate -> foe, split -> well -> scarecrow -> her -> beater -> straw -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), HX = require('../parts_hx'), X = require('../parts_x1'), Y = require('../parts_x2'), H = require('../parts_hx3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('whipping_boy', { land: [480, 330] }), L = [420, 60], lit = '#fff4d0'; H.farmYard(C, { gate: [22, 250], rug: [462, 590] });
  const p = [158, 512], k = 0.8, q = (x, y) => [p[0] + x * k, p[1] + y * k]; H.shade(C, p[0], p[1], 100 * k); const M = Y.foe(C, [q(0, 0), q(0, -110), q(-2, -200), q(-6, -268), q(-2, -306)], k, 1, { L: [420, 60], lit: '#fff4d0', eyes: 'wide', seed: 5, head: -4, rimW: 3.6, alw: 3.4 });
  M.cleaver(q(-50, -250), q(-120, -176), q(-122, -108), 100, -1, 0.9); H.splitStraw(C, q(44, -206), k * 0.95, { dir: -4 }); M.arm(q(-20, -232), q(-10, -120), q(40, -152), 'open', true);
  H.wellRing(C, [366, 566], 92, 92);
  H.shade(C, 470, 604, 110); H.scarecrow(C, [470, 610], 1.1, { lean: -9 });
  const o = { at: [852, 428], scale: 1.16, mirror: true, hide: ['pin', 'poppet'] }, gf = [668, 350], gn = [726, 368]; H.shade(C, 850, 610, 180); const R = U.fit(C, 'hexweaver', { torso: 18, head: 2, skirt: 22 }, o, { n: gn, f: gf, feet: { n: [760, 604], f: [980, 600] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 4, rim: lit });
  H.carpetBeater(C, gn, [540, 326], 76); { const hp = [496, 316]; O.knockLines(C, hp, 12, 5); PV.halo(C, hp, 90, 0.5, '#fff0c0'); for (let i = 0; i < 34; i++) { const a = (118 + (i * 47) % 200), d = 30 + (i * 61) % 150; if ((i % 5 === 0 && d < 60) || (hp[0] + Math.cos(a * Math.PI / 180) * d * 1.1 < 464 && hp[1] + Math.sin(a * Math.PI / 180) * d < 292)) continue; H.straw(C, [hp[0] + Math.cos(a * Math.PI / 180) * d * 1.1, hp[1] + Math.sin(a * Math.PI / 180) * d * 0.9 - 10], a + ((i * 29) % 70) - 35, 22 + (i * 13) % 26, 3.6); } }
  R.top(['hand_f']); R.top(['hand_n']);
  return C.svg();
};
