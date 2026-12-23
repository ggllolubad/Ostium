'use strict';
// Fracture. Chain: the Hexweaver stands behind her big cheval mirror and holds it turned to the foe -> the foe flexes,
// cleaver raised, and sees itself in the glass, all its strength looking back at it -> the glass cracks right across
// the reflection's raised forearm -> the same crack splits open, glowing, in the foe's real forearm, chips flying off it
// (Deal 4, plus more per Might on the target: the stronger it stands, the more glass it sees).
// Anchor: the mirror (rd/hx_obj/cracked_glass.png, hole filled; trace/hx__cracked_glass.json: glass outline, left
// post), feet on the floor at y 598, squashed across (turned toward the foe). The glass is repainted in its own traced
// outline (X.glassBase / glassTop: silvered depth, bevel, streaks, catch-light) with the foe's reflection between (the
// same foe pose flipped, set back, clipped to the glass). The crack in the glass starts on the reflection's measured
// forearm; the split on the real foe crosses its measured forearm at the same fraction of its length. She stands
// at the mirror's left side, leaning in to watch past it; her near fist is solved onto the traced left post and drawn again over it.
// Layers: foe -> hero -> mirror -> glass depth -> reflection -> glass cracks -> bevel, streaks, catch-light -> her near
// fist again over the post -> the split in the foe's arm.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('cracked_glass', { land: [760, 300] }); P.inkDefs(C);
  const id = 'cracked_glass', T = X.feats(id), s = 0.55, sx = 0.5, M = X.pinPlan(id, [348, 1074], [462, 600], 0, sx, { sy: s });
  const F = hy.foe(C, 'raise', { at: [880, 606], h: 470 });
  // her, behind the mirror: near fist on the left post at chest height
  const post = M.at([T.points.post[0], 1074 - (600 - 300) / s]);
  const sc = 1.25, o = { at: [142, 520], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: -4, head: -4, thigh_n: -8, shin_n: 6, thigh_f: 12, shin_f: -2, hand_n: -30 };
  const near = X.reachPick(base, o, 'n', [post[0] - 2, post[1]], R2 => -R2.J('forearm_n')[1], { sh: [-140, 40], el: [-40, 100], step: 4, tol: 6 });
  // her far arm hanging behind her
  const shf = X.probe(near.pose, o).J('upperarm_f');
  const far = X.reach(near.pose, o, 'f', [shf[0] - 30, shf[1] + 250], { sh: [-40, 220], el: [-100, 60], step: 4 }), pose = far.pose;
  X.draw(C, pose, o);
  M.put(C);
  const glass = X.region(M, 'glass'), cid = X.glassBase(C, glass);
  const xs = glass.map(q => q[0]), ys = glass.map(q => q[1]), gx0 = Math.min(...xs), gy0 = Math.min(...ys), gx1 = Math.max(...xs), gy1 = Math.max(...ys);
  // the reflection: the same foe flipped to face the real one, set back (smaller), its feet below the glass
  C.raw(`<g clip-path="url(#${cid})" opacity="0.92">`);
  const Rf = hy.foe(C, 'raise', { at: [gx0 + (gx1 - gx0) * 0.3, gy1 + 70], h: 390, flip: true });
  C.raw(`<rect x="${f(gx0)}" y="${f(gy0)}" width="${f(gx1 - gx0)}" height="${f(gy1 - gy0)}" fill="#6a7c96" opacity="0.2"/>`);
  const kf = 0.5, hit = X.lerp(Rf.elbow, Rf.hand, kf);
  // the crack's pattern is drawn once on a blank card (so the same pattern can be laid on the real arm, mirrored)
  const B1 = X.blank(); X.cracks(B1, [0, 0], 150, 8, { lip: '#eef4ff', groove: '#0a0c12', w: 3 });
  C.raw(`<g transform="translate(${f(hit[0])},${f(hit[1])})">${B1.body.join('')}</g>`);
  C.raw('</g>');
  X.glassTop(C, glass, cid, { glintR: 30 });
  X.draw(C, pose, o, { only: ['hand_n'] });
  // the same crack opening in the real arm, across its forearm at the same place
  // the same crack opening in the real arm, at the same place along it: the glass crack's own pattern, mirrored (the
  // reflection is flipped), glowing, clipped to the forearm (a capsule from the measured elbow to the hand)
  const mid = X.lerp(F.elbow, F.hand, kf), u = X.norm([F.hand[0] - F.elbow[0], F.hand[1] - F.elbow[1]]), n = [-u[1], u[0]], hw = 13 * F.s / 0.78;
  const arm = [[F.elbow[0] - n[0] * hw - u[0] * 10, F.elbow[1] - n[1] * hw - u[1] * 10], [F.hand[0] - n[0] * hw + u[0] * 14, F.hand[1] - n[1] * hw + u[1] * 14], [F.hand[0] + n[0] * hw + u[0] * 14, F.hand[1] + n[1] * hw + u[1] * 14], [F.elbow[0] + n[0] * hw - u[0] * 10, F.elbow[1] + n[1] * hw - u[1] * 10]], ca = 'ca' + C.id_();
  C.def(`<clipPath id="${ca}"><path d="${X.D(arm, true)}"/></clipPath>`);
  C.glow(mid[0], mid[1], 110, '#b890ff', 0.85);
  const B2 = X.blank(); X.cracks(B2, [0, 0], 150, 8, { lip: '#ffffff', groove: '#c49cff', w: 3 });
  C.raw(`<g clip-path="url(#${ca})"><g transform="translate(${f(mid[0])},${f(mid[1])}) scale(-0.8,0.8)">${B2.body.join('')}</g></g>`);
  X.splitGlow(C, mid, mid, { dir: [0.5, -0.85], w: 0.01, chips: 4 });
  if (process.env.HXDBG) console.warn('  HY cracked_glass: ' + ['near', near.a, near.b, near.d.toFixed(1), 'hit', hit.map(Math.round), 'post', post.map(Math.round), 'glass', [gx0, gy0, gx1, gy1].map(Math.round)].join(' '));
  return C.svg();
};
