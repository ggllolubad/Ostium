'use strict';
// Retort (al_rectify). Chain: the retort sits in its ring stand over a spirit lamp, the flame licking its bulb, and the
// charge in it boils -> the alchemist, beside it, steadies its neck in his gauntleted far fist and lays its beak on the
// foe -> the boiling distillate spits out of the beak in a scalding jet wrapped in steam -> it bursts on the foe's chest
// and takes fire there, running down the cloak wet (Apply 2 Fire and 1 Water; the rectified spirit improves a flask).
// Anchors: the stand's ring is set on the floor line; the bulb sits in the ring (from the ring's centre); the lamp
// stands on the floor under the ring and its flame runs from the wick to the bulb's underside; the far fist is solved
// onto a point of the retort's neck (mapped); the jet runs from the beak's mapped tip to the foe's measured chest.
// Layers: foe -> wet on it (clipped) -> the alchemist -> lamp and its flame -> stand -> retort -> far fist over the
// neck -> jet -> steam -> fire on the foe -> eyes.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_rectify', { land: [780, 330] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null';
  const F = hy.foe(C, 'recoil', { at: [930, 640], h: 486 }), hit = A.lerp2(F.chest, F.front, 0.3);
  // the stand, the retort in its ring, the lamp under it
  const ring = [500, 430], rk = 0.8, bulbC = [ring[0], ring[1] - 58 * rk * 0.78];
  const neck = (q => [bulbC[0] + q[0] * rk, bulbC[1] + q[1] * rk])([70, -96]), tipP = [bulbC[0] + 336 * rk, bulbC[1] - 24 * rk];
  A.drench(C, F, [hit[0] + 16, hit[1] - 10], 170, { runs: 4, drips: 1, film: 0.3 });
  // the alchemist, whole, beside the stand, his far fist on the retort's neck; his near arm low
  const scale = 0.84, at = [318, floorY - 275 * scale], base = { torso: 6, head: 6 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const bf = A.reach(C, base, 'f', neck, o, { ua: [-120, 150, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [at[0] + 40, at[1] + 70], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o), ff = R.fist('f');
  P.ground(C, at[0] + 10, 170, floorY + 4, 0.45);
  R.put();
  P.ground(C, ring[0], 120, floorY + 2, 0.5);
  const wick = A.spiritLamp(C, [ring[0], floorY], 64);
  A.fireO(C, [wick[0], wick[1] + 4], 26, wick[1] - (bulbC[1] + 46 * rk) + 6, { n: 2, smoke: 0, drift: 0, embers: 2, bare: false });
  A.tripod(C, ring, 52, floorY);
  const RT = A.retort(C, bulbC, rk, {});
  // the ring's near half again over the bulb, so the bulb sits IN it
  C.raw(`<path d="M${f(ring[0] - 52)},${f(ring[1])}A52,14.6 0 0 0 ${f(ring[0] + 52)},${f(ring[1])}" fill="none" stroke="${INK}" stroke-width="10"/><path d="M${f(ring[0] - 52)},${f(ring[1])}A52,14.6 0 0 0 ${f(ring[0] + 52)},${f(ring[1])}" fill="none" stroke="#5a5e62" stroke-width="5.5"/>`);
  R.over(['hand_f']);
  // the scalding jet: out of the beak, one body, steam wrapped round it, breaking on the foe's chest
  const HOT = { body: '#dc8a48', core: '#fff2d8', shade: '#6a2a0c', foam: '#f6d4a8' }, tip = RT.tip;
  A.slosh(C, [tip, [tip[0] + 50, tip[1] - 12], [A.lerp2(tip, hit, 0.7)[0], A.lerp2(tip, hit, 0.7)[1] - 14], [hit[0] - 10, hit[1]]], 40, { head: 0.75, fingers: 4, drops: 3, start: 0.16, fan: 1.7, flen: 0.8, sag: 0.4, tear: 1, endT: 0.84, col: HOT });
  S.smoke(C, [[tip[0] + 10, tip[1] - 6], [tip[0] + 70, tip[1] - 40], [hit[0] - 60, hit[1] - 70], [hit[0] - 10, hit[1] - 140]], 26, { col: '#f0f0ec', shade: '#9a9a94', op: 0.55 });
  A.fireO(C, [hit[0] + 18, hit[1] + 4], 74, 104, { n: 4, smoke: 0.3, drift: 0.2, embers: 8 });
  A.foeEyes(C, F);
  require('fs').appendFileSync(dbg, `rectify bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} ff ${ff.map(Math.round)} neck ${neck.map(Math.round)} tip ${tip.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
