'use strict';
// Red Hand (redo). Chain: the Hexweaver lunges in and claps her own near fist flat on the foe's chest -> her long iron
// pin is driven through the back of that hand and on into the foe, nailing the hand there -> her blood wells round the
// pin, runs over her knuckles and down onto the foe, and spreads in a red smear round the fist and down its front: a red
// hand on it (Lose 2 HP; Hex for every drop of it).
// Anchor: her fist. Her FAR arm is the pinned one (its shoulder sits further forward than the near one, so the fist
// lands well clear of her face and the pin's head has open air round it). The arm is solved fully extended, 27 deg
// down; the fist's real outline is the rig's hand_f points kept within reach of the wrist (the rest of hand_f is legs).
// The foe is placed FROM the fist: where a level line at the fist's height meets the foe's real outline (X.foeSpan)
// is set 80 px behind the fist's face, so the fist lies wholly on its chest. The pin's entry is a measured point on
// the back of the fist (the outline's point furthest up and back); its head is laid out along the pin's line, up and
// back. The near arm is solved to hang straight down at her side (it hides nothing; nothing crosses the candles).
// Blood: a run from the wound over the knuckles to the fist's real lower edge (clipped to the hand's outline); from
// there a pool and three runs down the foe (one merged wet shape), clipped to the foe's outline and to beyond the wrist.
// Layers: foe -> hero (rig pin and poppet hidden) -> pool and runs on the foe (over the hero's halo) -> blood on the fist
// -> the pin -> its glint.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const C = hy.card('martyrs_pin', { land: [760, 330] }); P.inkDefs(C);
  // her near arm thrown out straight, a little down: solved toward a point beyond its reach, so it ends fully extended
  const sc = 1.65, o = { at: [380, 572], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const hr = -30;   // the fist turned so its finger face meets the chest square
  const base = { torso: -4, head: -38, hand_f: hr, thigh_n: -26, shin_n: 20, thigh_f: 18, shin_f: 6 };
  // the FAR arm is the pinned one: its shoulder sits further forward, so the fist lands well clear of her face
  const sh0 = X.probe(base, o).J('upperarm_f'), aim = 27 * Math.PI / 180;
  const far = X.reach(base, o, 'f', [sh0[0] + 900 * Math.cos(aim), sh0[1] + 900 * Math.sin(aim)], { sh: [-60, 160], el: [-90, 90], step: 4 });
  // the far hand's own outline (the rig's hand_f points also carry the legs: keep those near the wrist)
  const handF = R2 => { const c = R2.J('hand_f'); return R2.pts('hand_f').filter(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < 40 * sc); };
  const most = (pp, d) => pp.reduce((b2, q) => (q[0] * d[0] + q[1] * d[1] > b2[0] * d[0] + b2[1] * d[1] ? q : b2));
  const R0 = X.probe(far.pose, o), fr0 = most(handF(R0), [1, 0.15]);
  // the foe placed from the fist: its outline at the fist's height runs 80 px behind the fist's face, so the fist lies
  // wholly on its chest
  const Fh = 580, m = hy.foe(C, 'stand', { at: [0, 0], h: Fh, measure: true }), fy = Math.round(fr0[1] + 345), e0 = X.foeSpan(m, fr0[1] - fy)[0];
  const F = hy.foe(C, 'stand', { at: [fr0[0] - 80 - e0, fy], h: Fh });
  // the near arm hanging straight down at her side, over her skirt
  const sh = X.probe(far.pose, o).J('upperarm_n');
  const near = X.reach(far.pose, o, 'n', [sh[0] + 20, sh[1] + 300], { sh: [-60, 80], el: [-60, 60], step: 4 }), pose = near.pose;
  const R = X.probe(pose, o), hp = handF(R), w = R.J('hand_f'), fr = most(hp, [1, 0.15]);
  // the back of the fist: the hand polygon's point furthest up and back (away from the foe); the pin goes in a little
  // inside it, along a line from up-left
  const back = most(hp, [-0.35, -1]), ent = [back[0] + 14, back[1] + 10], pd = X.norm([0.62, 0.78]), L = 250, head = [ent[0] - pd[0] * L, ent[1] - pd[1] * L];
  // where the pin's line leaves the fist on the foe's side, and where it goes into the foe a little beyond it
  let ex = ent; for (let t = 0; t < 200; t += 2) { const q = [ent[0] + pd[0] * t, ent[1] + pd[1] * t]; if (X.inside(q, hp)) ex = q; }
  const inF = [ex[0] + pd[0] * 26, ex[1] + pd[1] * 26];
  const low = hp.filter(q => Math.abs(q[0] - (ent[0] + 8)) < 10).reduce((a, q) => (q[1] > a[1] ? q : a), [ent[0], ent[1]]);
  // ---- blood on the foe, clipped to its outline: the red hand, a wet stain spreading out from under the fist's face,
  // with runs down the foe's front
  const cfo = 'fo' + C.id_(); C.def(`<clipPath id="${cfo}"><path d="${smooth(F.outline, true, 0.75)}"/></clipPath>`);
  X.draw(C, pose, o);
  // the blood on the foe is drawn over the hero's halo (so the halo does not wash it pale), beyond the wrist, on the foe
  const fa = X.forearm(R, 'f'), wl = [fa.w[0] - fa.n[0] * 400, fa.w[1] - fa.n[1] * 400], wr = [fa.w[0] + fa.n[0] * 400, fa.w[1] + fa.n[1] * 400], cw = 'cw' + C.id_();
  C.def(`<clipPath id="${cw}"><path d="${X.D([wl, wr, [wr[0] + fa.u[0] * 600, wr[1] + fa.u[1] * 600], [wl[0] + fa.u[0] * 600, wl[1] + fa.u[1] * 600]], true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cw})">`);
  // where it runs out from under the fist: the fist's lowest points on its face side
  const bot = x => hp.filter(q => Math.abs(q[0] - x) < 6).reduce((m2, q) => Math.max(m2, q[1]), -1e9);
  const ft = [fr[0] - 22, bot(fr[0] - 22)];
  X.wetStain(C, [ft[0], ft[1] - 2], 22, 9, [[-12, 120, 12], [6, 185, 14], [18, 80, 9]], { clip: cfo, rough: 0.6 });
  C.raw('</g>');
  // ---- blood on the fist: welling round the shaft where it goes in, running down the back of the hand to its lower
  // edge (clipped to the hand's own outline) and dropping off it
  const cg = 'hg' + C.id_(); C.def(`<clipPath id="${cg}"><path d="${X.D(hp, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cg})">`);
  X.bloodRun(C, [[ent[0] + 2, ent[1] + 2], [ent[0] + 12, (ent[1] + ft[1]) / 2], [ft[0] + 2, ft[1] + 4]], 11, 9, { bead: false, fill: '#5e0705', edge: '#170101', lite: '#d04a34' });
  C.raw('</g>');
  X.wetStain(C, [ent[0] + 2, ent[1] + 3], 13, 9, [], {});

  // ---- the pin, through the back of the hand
  X.ironPin(C, head, ent, { w: 8, r: 14, glintR: 46 });
  if (process.env.HXDBG) { console.warn('  HY martyrs_pin: ' + ['near', near.a, near.b, 'far', far.a, far.b, far.d.toFixed(1), 'chest', F.chest.map(Math.round), 'face', fr.map(Math.round), 'ent', ent.map(Math.round), 'head', head.map(Math.round)].join(' '));
    C.raw(`<path d="${X.D(hp, true)}" fill="none" stroke="#0f0" stroke-width="1.5"/><circle cx="${f(fr[0])}" cy="${f(fr[1])}" r="4" fill="#0ff"/><circle cx="${f(back[0])}" cy="${f(back[1])}" r="4" fill="#f0f"/>`); }
  return C.svg();
};
