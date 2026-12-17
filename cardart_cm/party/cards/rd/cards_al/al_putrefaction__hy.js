'use strict';
// Toadstool (al_putrefaction). Chain: the alchemist has heaved a sod of rotten earth grown with toadstools two-handed
// at a soaked foe -> it has burst on the foe's chest and stuck there, clods flying off it (Deal 2) -> the toadstools
// stand out of the foe's cloak and the water it was soaked in has gone green with their rot, running down it (Water
// turned to Toxin) -> the rot smoulders: fire licks up out of the burst sod (Apply 2 Fire).
// Anchors: the sod (drawn: the cut-out's tan caps did not read as toadstools) sits on the foe's measured chest; the green wet is clipped to the
// foe's outline from that point down; the clods fly out from the mound's mapped edge; the fire stands on the mound's
// mapped top; the heave's trail runs from the measured fists to the mound.
// Layers: foe -> the green wet and runs (clipped) -> eyes -> the sod and its toadstools -> the fire on it -> clods ->
// the alchemist -> his trail.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), CK = require('../../card_kit'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_putrefaction', { land: [800, 300] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const F = hy.foe(C, 'recoil', { at: [850, 612], h: 474 }), hit = A.lerp2(F.chest, F.front, 0.25);
  // the water it was soaked in, gone green with the rot: a wet sheet over the cloak from the hit down, runs below it
  A.drench(C, F, [hit[0] + 20, hit[1] - 30], 190, { col: A.FEN, runs: 6, drips: 2, film: 0.42 });
  // the sod, burst on its chest and stuck: a splat of black rotten earth against the cloak, crumbling at its edge, lit
  // along its top; the toadstools standing out of it, each its own height and lean
  const sod = CK.blob(r, hit, 62, 16, 0.42, 0.72, -0.3), H = { at: q => [hit[0] + (q[0] - 470) * 0.24, hit[1] + (q[1] - 880) * 0.24] };
  C.raw(`<path d="${A.DL(CK.catmull(sod.concat([sod[0]]), 3), true)}" fill="#2e2016" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="${smooth(sod.filter(q => q[1] < hit[1]).sort((a2, b2) => a2[0] - b2[0]).map(q => [q[0], q[1] + 4]), false, 0.8)}" fill="none" stroke="#7a5e40" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`);
  for (let i = 0; i < 6; i++) { const q = [hit[0] + (r() - 0.5) * 80, hit[1] + (r() - 0.5) * 40]; C.raw(`<path d="${A.DL(CK.blob(r, q, 4 + r() * 4, 6, 0.5, 0.8), true)}" fill="#4a3624" stroke="#140c06" stroke-width="1"/>`); }
  for (const [dx, dy, a2, h2, w2] of [[-30, -10, -118, 110, 68], [12, -18, -88, 150, 84], [40, 0, -58, 86, 56]]) A.toadstool(C, [hit[0] + dx, hit[1] + dy], a2, h2, w2);
  // the rot smoulders: fire licking up out of the sod round the stalks' feet, orange, a little smoke
  for (const [p, w, h] of [[[hit[0] - 40, hit[1] + 20], 34, 54], [[hit[0] + 34, hit[1] + 26], 40, 62]]) A.fireO(C, p, w, h, { n: 2, smoke: 0.25, drift: 0.3, embers: 4, bare: true });
  // clods of earth flying off where it burst
  for (const [q, dx, dy, k] of [[[40, 860], -70, -40, 1], [[90, 960], -60, 30, 0.8], [[900, 840], 50, -60, 0.9], [[760, 990], 40, 50, 0.7], [[400, 1000], -10, 70, 0.75]]) { const p = H.at(q), c = [p[0] + dx, p[1] + dy], b = CK.blob(r, c, 9 * k, 8, 0.5, 0.8);
    C.raw(`<path d="${A.DL(b, true)}" fill="#3e2c1c" stroke="${INK}" stroke-width="2"/><path d="M${f(c[0] - 5 * k)},${f(c[1] - 4 * k)}q5,-4 10,-1" stroke="#8a6c4a" stroke-width="2" fill="none" stroke-linecap="round"/>`); }
  A.foeEyes(C, F);
  // the alchemist, whole, both arms out forward together at the end of the heave
  const scale = 0.86, at = [236, floorY - 275 * scale], base = { torso: 16, head: 8, thigh_n: -16, thigh_f: 14 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const bn = A.reach(C, base, 'n', [470, 252], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const bf = A.reach(C, bn.pose, 'f', [462, 226], o, { ua: [-120, 150, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, bf.pose, o), nf = R.fist('n'), ff = R.fist('f');
  P.ground(C, at[0] + 10, 170, floorY + 4, 0.45);
  R.put();
  // the sod's flight: a few dry strokes from the fists toward the foe, and a crumb or two shed on the way
  const mid = A.lerp2(nf, hit, 0.5), path = [[nf[0] + 30, nf[1] - 10], [mid[0], mid[1] - 60], [hit[0] - 120, hit[1] - 30]];
  for (const [dy, w, op] of [[0, 5, 0.5], [16, 3.5, 0.35]]) P.dry(C, path.map(q => [q[0], q[1] + dy]), w, '#d8c8a8', { dry: 1, body: false, op, bristles: 3 });
  for (const t of [0.45, 0.7]) { const q = A.lerp2(path[1], path[2], t); C.raw(`<path d="${A.DL(CK.blob(r, [q[0], q[1] + 14], 4.5, 7, 0.5, 0.8), true)}" fill="#3e2c1c" stroke="${INK}" stroke-width="1.6"/>`); }
  require('fs').appendFileSync(dbg, `putrefaction bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} hit ${hit.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
