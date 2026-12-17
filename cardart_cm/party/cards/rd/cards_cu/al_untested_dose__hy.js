'use strict';
// Untested Dose (Alchemist; a hero heals, adds a Bad Batch). Chain: the duelist is hurt, slumped back with his head
// tipped up, his hand pressed to a bloodied side -> the alchemist leans over him and tips a small unlabelled vial to
// his lips, a thin run of it going in -> at the alchemist's belt waits a second vial, clouded and murky (the batch that
// will come back to bite). Close, two figures from the waist up, facing each other.
// Anchor: the duelist's mouth (from his posed head); the vial's lip is set at it and the alchemist's fist solved to the
// vial's grip. Layers: him (alchemist) behind -> the duelist -> blood on his side -> the vial and its run -> belt vial.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), U = require('../parts_cu'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('al_untested_dose', { land: [600, 250] });
  // the wounded duelist, facing left, slumped back
  const od = { at: [610, 640], scale: 1.32, hide: ['rapier', 'dagger'], mirror: true };
  const pd = { torso: -22, head: -30, upperarm_n: 40, forearm_n: -30, upperarm_f: -100, forearm_f: 120, cape: 10 };
  const D = A.hero(C, pd, Object.assign({ cls: 'duelist' }, od));
  const hb = D.bbox('head'), mouth = [hb[0] + (hb[2] - hb[0]) * 0.16, hb[1] + (hb[3] - hb[1]) * 0.74];
  // the vial, lip at his mouth, tipped up; held round its body
  const k = 1.0, a = 112, rr = a * Math.PI / 180, V = q => [lip[0] + (q[0] * Math.cos(rr) - q[1] * Math.sin(rr)) * k, lip[1] + (q[0] * Math.sin(rr) + q[1] * Math.cos(rr)) * k];
  const lip = [mouth[0] - 12, mouth[1] - 12], grip = V([0, 62]);
  const oa = { at: [320, 660], scale: 1.32, hide: ['flask'] };
  const base = { torso: 18, head: 16, upperarm_f: 120, forearm_f: 80 };
  const B = U.reachS(C, 'alchemist', base, oa, 'n', grip, { ua: [-140, 0, 3], fa: [-120, 30, 3] });
  const R = A.hero(C, B.pose, oa);
  C.glow(mouth[0] - 40, mouth[1], 200, '#f0d090', 0.35);
  R.put();
  D.put();
  // the wound under his hand: blood soaked through the doublet, a run below it
  const side = D.fist('n'); P.blood(C, [side[0] + 30, side[1] - 4], 15, { runs: 2, run: 46, fleck: 2 }); P.blood(C, [side[0] - 8, side[1] + 26], 10, { runs: 1, run: 40, fleck: 1 });
  A.vial(C, lip, a, k, { liq: '#b8a24a', lv: 0.35 });
  R.over(['hand_n']);
  // a thin run from the lip into his mouth
  A.ribbon(C, [[lip[0] + 2, lip[1] + 2], [lip[0] + 8, lip[1] + 8], [mouth[0] + 2, mouth[1] + 2]], 4, 3, { body: '#b8a24a', core: '#f4ecc0', shade: '#5a4a14' });
  // the second vial at his belt: clouded, murky, stoppered, waiting
  const belt = R.J('torso'), bv = [belt[0] + 64, 474];
  A.vial(C, bv, -8, 1.05, { liq: '#5a6a2a', lv: 0.8, cork: 'in' });
  for (const [dx, dy, r] of [[-6, 52, 7], [6, 64, 6], [-3, 78, 8], [9, 86, 5]]) C.raw(`<circle cx="${f(bv[0] + dx)}" cy="${f(bv[1] + dy)}" r="${r}" fill="#8a9a52" opacity="0.6"/>`);
  console.error('  dose: mouth', mouth.map(Math.round), 'grip', grip.map(Math.round), 'err', B.d.toFixed(1), JSON.stringify(B.pose), 'belt', bv.map(Math.round), 'dhead', hb.map(Math.round));
  return C.svg();
};
