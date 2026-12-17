'use strict';
// Ledger (exhaust set, Hexweaver, Pactbound; new). A Rite: it pays out whenever an affliction leaves.
// Chain: the Pactbound keeps her account in a ledger -> she holds it open on her near hand and draws the bloodied tip
// of the bone knife through an entry -> the struck line is wet blood, and it smokes as the debt it records leaves (the
// lines she has struck before still smoke faintly: the rite has paid before and will pay again).
// Anchor: the knife's tip, which is a measured point of the page (a row of the ledger, from ledgerBook's own page
// geometry). The book is set on her near fist (solved first; the spine's foot sits in the fist); the knife's grip is
// put back from the tip along the knife; her far fist is solved onto the grip.
// Layers: hero (without her far arm) -> the ledger -> the struck lines -> their smoke -> her far arm -> the knife ->
// her far fist again over the grip -> her near fist again over the spine's foot.
const K = require('../r2kit'), P = require('../r2parts'), CK = require('../../card_kit'), Y = require('../parts_ey'), X = Y.HX, S = Y.S, { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ledger', { land: [700, 300] }); P.inkDefs(C); Y.defs(C);
  const sc = 1.2, o = { at: [300, 500], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  const base = { torso: 12, head: 12 };
  // the ledger, held open low in front of her: its left page's foot rests on her far fist, tilted up to her eyes
  const W = 316, H = 188, rot = -4, c = [622, 452];
  const blankB = Y.ledgerBook(Y.blank(), c, W, H, rot), hold = blankB.pg(-1, 0.42, 1.04);
  const far = X.reach(base, o, 'f', [hold[0], hold[1] + 8], { sh: [-60, 220], el: [-140, 140] }), Ff = far.c;
  // the struck row (right page, row 4) and the knife's tip on it, part way along; the knife down to it from her near fist
  const [r0, r1] = blankB.row(1, 4), tip = Y.lerp(r0, r1, 0.5);
  const KA = 20, KL = 160, ka = KA * Math.PI / 180, g = [tip[0] - Math.cos(ka) * KL, tip[1] - Math.sin(ka) * KL];
  const near = X.reach(far.pose, o, 'n', g, { sh: [-170, 90], el: [-140, 140] }), Fn = near.c, pose = near.pose;
  X.draw(C, pose, o);
  const B = Y.ledgerBook(C, c, W, H, rot);
  // entries struck before: dried brown lines, a thread of smoke still off each
  const old = [[-1, 2], [-1, 6], [1, 1]];
  for (const [side, i] of old) { const [a, b] = B.row(side, i, 0.18, 0.93), pts = [a, Y.lerp(a, b, 0.5).map((v, j) => v + (j ? 1.5 : 0)), b]; Y.strike(C, pts, 3, { fresh: false }); }
  // the entry she strikes now: wet blood from the row's start to the knife's tip
  { const pts = [r0, Y.lerp(r0, tip, 0.35).map((v, j) => v + (j ? -1.2 : 0)), Y.lerp(r0, tip, 0.7).map((v, j) => v + (j ? 1 : 0)), tip]; Y.strike(C, pts, 4.4, { fresh: true }); }
  // the smoke: thin curls rising off the struck lines, strongest off the fresh one
  const SM = { col: '#5a544e', shade: '#1e1a18', op: 0.6 };
  for (const [side, i] of old) { const [a, b] = B.row(side, i, 0.18, 0.93), m = Y.lerp(a, b, 0.35 + 0.3 * C.r()); Y.wisp(C, [m[0], m[1] - 2], 46, { w: 2.2, sway: 6, seed: i + side * 5, col: '#7a726a' }); }
  for (const [k, t] of [0.15, 0.42, 0.7, 0.93].entries()) { const m = Y.lerp(r0, tip, t); Y.wisp(C, [m[0], m[1] - 3], 80 + k * 14, { w: 4, sway: 11, seed: 11 + k, col: '#4e4844' }); }
  Y.boneKnife(C, g, KA, KL);
  // its tip bloodied: the last finger's length of the blade red
  { const t0 = Y.lerp(g, tip, 0.78); X.bloodRun(C, [t0, Y.lerp(t0, tip, 0.5), tip], 3.2, 1.4, { bead: false }); }
  X.draw(C, pose, o, { only: ['upperarm_n', 'forearm_n', 'hand_n'], filter: 'url(#fig)' });
  X.draw(C, pose, o, { only: ['hand_f'] });
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ near: Math.round(near.d), far: Math.round(far.d), Fn, Ff, g, tip })); for (const q of [Fn, Ff, g, tip, c]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};
