'use strict';
// Settle Up (exhaust set, Hexweaver, Pactbound). Redo 2 (director: the bundle read as a ladder; the knee did not show).
// Chain: her debts are tally sticks, each notched, four of them bound together by two wrapped cords -> standing on one
// leg she drives her raised knee up into the bundle's middle and hauls both ends down with her fists -> it snaps across
// the knee: every stick breaks, its split ends bristling with splinters -> from the break one broken piece of every
// stick flies at the foe, and each one strikes it (clears every Blood Debt, one hit for each).
// Anchor: her raised knee (the rig's knee joint, far leg). The bundle's break is put on top of the knee; its two
// halves fall away from there to her fists, which are solved onto points of the halves near their outer ends; the
// pieces leave the break toward the foe, which is placed beyond them, and each piece's strike is a point on the foe.
// Layers: floor -> foe -> hero -> her raised leg again over her skirt -> the bundle's back sticks -> front sticks ->
// cords -> her fists again over the ends -> the flying pieces and splinters -> the strikes on the foe.
const K = require('../r2kit'), P = require('../r2parts'), CK = require('../../card_kit'), Y = require('../parts_ey'), X = Y.HX, S = Y.S, { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('settle_up', { land: [800, 300] }); P.inkDefs(C); Y.defs(C);
  Y.floor(C, 480);
  const sc = 1.12, o = { at: [300, 390], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  const base = { thigh_f: -80, shin_f: 84, torso: 4, head: 18, thigh_n: 2, shin_n: 2 }, PR = X.probe(base, o), knee = PR.J('shin_f');
  // the bundle: an inverted V with its apex on the knee; each half 150 long, falling 26 degrees
  const thick0 = 22 * 0.62 * 1.5 + 22 * 0.6, brk = [knee[0] + 2, knee[1] - thick0 - 14], hl = 160, fall = 24 * Math.PI / 180, A = [brk[0] - Math.cos(fall) * hl, brk[1] + Math.sin(fall) * hl], B = [brk[0] + Math.cos(fall) * hl, brk[1] + Math.sin(fall) * hl];
  const far = X.reach(base, o, 'f', Y.lerp(brk, A, 0.8), { sh: [-60, 220], el: [-140, 140] });
  const near = X.reach(far.pose, o, 'n', Y.lerp(brk, B, 0.78), { sh: [-120, 120], el: [-90, 90] }), pose = near.pose;
  const F = hy.foe(C, 'recoil', { at: [900, 600], h: 470 });
  X.draw(C, pose, o);
  X.draw(C, pose, o, { only: ['thigh_f', 'shin_f', 'foot_f'], filter: 'url(#fig)' });
  const BU = Y.stickBundle(C, A, brk, B, { n: 4, w: 22, seed: 6 });
  X.draw(C, pose, o, { only: ['hand_n'] }); X.draw(C, pose, o, { only: ['hand_f'] });
  // the pieces: one broken piece of each stick flies from the break at the foe and strikes it
  const targets = [[-34, -150], [-28, -60], [-46, 30], [-30, 120]].map(([dx, dy]) => [F.chest[0] + dx, F.chest[1] + dy]);
  BU.pieces.forEach((pc, i) => { const t = targets[i], from = Y.lerp(brk, t, 0.12), u = [t[0] - from[0], t[1] - from[1]], L = Math.hypot(u[0], u[1]), d = [u[0] / L, u[1] / L], c = Y.lerp(from, t, 0.5 + 0.12 * i);
    // its streak back to the break, then the piece itself turning in the air
    C.raw(CK.drybrush(C.r, [Y.lerp(from, c, 0.1), Y.lerp(from, c, 0.85)], 8, '#f0dcb8', { dry: 0.9, op: 0.3, body: false, bristles: 3 }));
    const ang = Math.atan2(d[1], d[0]) + (i % 2 ? 0.7 : -0.5), hw = 30, a2 = [c[0] - Math.cos(ang) * hw, c[1] - Math.sin(ang) * hw], b2 = [c[0] + Math.cos(ang) * hw, c[1] + Math.sin(ang) * hw];
    Y.tallyStick(C, a2, b2, 18, { notches: [0.5], seed: 20 + i }); Y.fibres(C, b2, [Math.cos(ang), Math.sin(ang)], 18, 7); Y.fibres(C, a2, [-Math.cos(ang), -Math.sin(ang)], 18, 6);
    C.burst(t, 30, { dir: d }); });
  // splinters thrown off the break
  for (const [a, L, w] of [[-60, 22, 4], [-30, 16, 3], [-90, 18, 3], [-10, 14, 3], [-120, 12, 3]]) { const r2 = a * Math.PI / 180; Y.woodSplinter(C, [brk[0] + Math.cos(r2) * 34, brk[1] + Math.sin(r2) * 34], [Math.cos(r2), Math.sin(r2)], L, w); }
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ near: Math.round(near.d), far: Math.round(far.d), knee })); for (const q of [knee, A, B, brk]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};
