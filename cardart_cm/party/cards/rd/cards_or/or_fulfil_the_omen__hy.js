'use strict';
// Shrike. Chain: the Augur (seen close, her head at the lower right, lifted) has spent every omen -> her shrike, the
// butcher bird, dives from her across the dark, every knucklebone from her pouch tumbling in its violet wake -> it
// drives its beak into the foe's breast -> the foe is thrown back, bleeding (spend all Omen, deal more per Omen spent).
// Anchor: the foe's own drawn outline. The impact point is on its front edge at chest height (O.spanAt on hy.foe's
// outline); the bird is pinned by its traced beak tip (trace/or__or_fulfil_the_omen.json: the bird alone without its
// perch twig and legs, clipped to that outline) a little inside that point, turned so its body runs back up along the
// line it dived down; the wake continues that line back toward her.
// Layers: floor -> the foe (thrown back) -> the wake and the bones in it -> the shrike (clipped to its traced outline)
// -> the foe's breast again over the beak's tip (clip: the outline, near the tip) -> the wound, blood flung and running
// -> the Augur's head and shoulders, close, at the lower right.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_fulfil_the_omen', F = O.feats(id);
  const C = hy.card(id, { land: [470, 280] }); P.inkDefs(C);
  O.flags(C, 400, { vp: [560, -300], lp: [380, 580], lr: 520, col: '#5e5652', lop: 0.4 });
  // the foe at the left, facing right (toward her), thrown back by the strike
  const fo = { at: [330, 612], h: 520, flip: true }, Fm = hy.foe(C, 'recoil', Object.assign({ measure: true }, fo)), pg = O.foePoly(Fm);
  hy.foe(C, 'recoil', fo); P.ground(C, fo.at[0], 120, 610, 0.5);
  const cy = Fm.chest[1] + 10, sp = O.spanAt(pg, cy), hit = [sp[1] - 5, cy];   // its front (right) edge, a little in
  // the dive: from the upper right down to the hit; the bird's body runs back up along it
  const dir = O.norm([1, -0.62]), L = 340, sc = L / Math.hypot(F.points.tail[0] - F.points.beak[0], F.points.tail[1] - F.points.beak[1]);
  const H = O.along(id, F.points.beak, F.points.tail, hit, O.ang([0, 0], dir), L);
  // the wake: a violet-dark streak running back from the tail toward her, the spent knucklebones tumbling in it
  const tail = H.at(F.points.tail), trk = []; for (let k = 0; k <= 10; k++) trk.push([tail[0] - dir[0] * 60 + dir[0] * k * 46, tail[1] - dir[1] * 60 + dir[1] * k * 46 + Math.sin(k * 0.5) * 6]);
  O.wake(C, trk, 90, '#4a2264', { lines: 4, op: 0.85, lite: '#c8a8ec' });
  for (const [t, a, k] of [[0.18, 30, 1.6], [0.34, -60, 1.45], [0.5, 110, 1.3], [0.66, 10, 1.15], [0.8, -120, 1.0]]) { const q = trk[Math.round(t * 10)], off = (t * 37 % 1 - 0.5) * 40; O.knuckle(C, [q[0] - dir[1] * off, q[1] + dir[0] * off], a, k); }
  // the shrike, clipped to its traced outline (no perch, no legs)
  O.drawLit(C, H, { clip: F.regions.bird });
  // the beak's tip in the breast: the foe's fill again over it, inside the outline and near the tip only
  { const cid = 'bk' + C.id_(), c2 = 'bc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${smooth(Fm.outline, true, 0.75)}"/></clipPath><clipPath id="${c2}"><circle cx="${f(hit[0])}" cy="${f(hit[1])}" r="12"/></clipPath>`);
    C.raw(`<g clip-path="url(#${c2})"><g clip-path="url(#${cid})"><path d="${smooth(Fm.outline, true, 0.75)}" fill="${O.foeFill(C)}"/></g></g>`); }
  // the wound where it went in: a dark puncture with a wet rim, blood flung back off the strike and running down
  const ent = [sp[1] - 2, cy];
  C.raw(`<ellipse cx="${f(ent[0] - 2)}" cy="${f(ent[1] + 2)}" rx="7" ry="10" fill="#2a0204" stroke="#7a0a08" stroke-width="2.4"/>`);
  P.blood(C, [ent[0] - 6, ent[1] + 12], 9, { runs: 2, run: 60, fleck: 0 });
  for (const [dx, dy, r] of [[16, 22, 4.5], [30, 34, 3.5], [8, 44, 3], [42, 26, 2.6]]) P.bloodDrop(C, [ent[0] + dx, ent[1] + dy], r);
  // the Augur, close at the lower right: head and shoulders only, mirrored (facing left, toward the strike), head lifted
  const o = { cls: 'oracle_augur', at: [1010, 860], scale: 2.3, mirror: true, hide: ['hourglass', 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const Ra = O.hero(C, { torso: 4, head: -16 }, o); Ra.put();
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_fo.txt', JSON.stringify({ hit, tail, head: Ra.bbox('head'), fhead: Fm.head, sc }));
  C._R = Ra; return C.svg();
};
